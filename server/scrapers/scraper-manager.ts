import { spawn, ChildProcess } from "child_process";
import { storage } from "../storage";
import path from "path";

interface RunningJob {
  jobId: number;
  process: ChildProcess;
  startTime: Date;
}

class ScraperManager {
  private runningJobs: Map<number, RunningJob> = new Map();
  private maxConcurrentJobs = 5;

  async startJob(jobId: number): Promise<boolean> {
    try {
      if (this.runningJobs.size >= this.maxConcurrentJobs) {
        console.log(`Max concurrent jobs (${this.maxConcurrentJobs}) reached. Job ${jobId} queued.`);
        return false;
      }

      const job = await storage.getScrapingJob(jobId);
      if (!job) {
        console.error(`Job ${jobId} not found`);
        return false;
      }

      const institution = await storage.getInstitution(job.institutionId);
      if (!institution) {
        console.error(`Institution ${job.institutionId} not found for job ${jobId}`);
        return false;
      }

      // Update job status
      await storage.updateScrapingJob(jobId, {
        status: "running",
        startedAt: new Date(),
      });

      // Start Python scraper process
      const scraperPath = path.join(process.cwd(), "server", "scrapers", "python-scraper.py");
      const pythonProcess = spawn("python3", [
        scraperPath,
        "--job-id", jobId.toString(),
        "--institution-url", institution.website,
        "--institution-id", institution.id.toString(),
      ]);

      // Store running job
      this.runningJobs.set(jobId, {
        jobId,
        process: pythonProcess,
        startTime: new Date(),
      });

      // Handle stdout (progress updates)
      pythonProcess.stdout.on("data", async (data) => {
        const output = data.toString().trim();
        console.log(`Job ${jobId} output: ${output}`);

        // Parse progress updates
        if (output.startsWith("PROGRESS:")) {
          const progress = parseInt(output.split(":")[1]);
          await storage.updateScrapingJob(jobId, { progress });
        }
      });

      // Handle stderr (errors)
      pythonProcess.stderr.on("data", async (data) => {
        const error = data.toString().trim();
        console.error(`Job ${jobId} error: ${error}`);

        // Log error
        await storage.createErrorLog({
          institutionId: job.institutionId,
          scrapingJobId: jobId,
          errorType: "scraper_error",
          message: error,
          severity: "medium",
          status: "open",
        });
      });

      // Handle process completion
      pythonProcess.on("close", async (code) => {
        const runningJob = this.runningJobs.get(jobId);
        if (runningJob) {
          this.runningJobs.delete(jobId);
        }

        const status = code === 0 ? "completed" : "failed";
        const completedAt = new Date();
        
        await storage.updateScrapingJob(jobId, {
          status,
          completedAt,
          progress: code === 0 ? 100 : job.progress || 0,
        });

        if (code === 0) {
          console.log(`Job ${jobId} completed successfully`);
          // Update institution last scraped time
          await storage.updateInstitution(job.institutionId, {
            lastScraped: completedAt,
          });
        } else {
          console.error(`Job ${jobId} failed with exit code ${code}`);
        }

        // Start next queued job if any
        this.processQueue();
      });

      console.log(`Started scraping job ${jobId} for ${institution.name}`);
      return true;

    } catch (error) {
      console.error(`Failed to start job ${jobId}:`, error);
      
      // Update job status to failed
      await storage.updateScrapingJob(jobId, {
        status: "failed",
        completedAt: new Date(),
      });

      return false;
    }
  }

  async pauseJob(jobId: number): Promise<boolean> {
    const runningJob = this.runningJobs.get(jobId);
    if (!runningJob) {
      return false;
    }

    // Send SIGTERM to pause the process
    runningJob.process.kill("SIGTERM");
    
    await storage.updateScrapingJob(jobId, {
      status: "paused",
    });

    this.runningJobs.delete(jobId);
    return true;
  }

  async stopJob(jobId: number): Promise<boolean> {
    const runningJob = this.runningJobs.get(jobId);
    if (!runningJob) {
      return false;
    }

    // Force kill the process
    runningJob.process.kill("SIGKILL");
    
    await storage.updateScrapingJob(jobId, {
      status: "failed",
      completedAt: new Date(),
    });

    this.runningJobs.delete(jobId);
    return true;
  }

  async resumeJob(jobId: number): Promise<boolean> {
    // For simplicity, treat resume as starting a new job
    return this.startJob(jobId);
  }

  getRunningJobs(): number[] {
    return Array.from(this.runningJobs.keys());
  }

  getJobStatus(jobId: number): RunningJob | undefined {
    return this.runningJobs.get(jobId);
  }

  private async processQueue(): Promise<void> {
    // Get pending jobs and start them if we have capacity
    const pendingJobs = await storage.getScrapingJobs();
    const queuedJobs = pendingJobs.filter(job => job.status === "pending");

    for (const job of queuedJobs) {
      if (this.runningJobs.size < this.maxConcurrentJobs) {
        this.startJob(job.id);
      } else {
        break;
      }
    }
  }

  async scheduleRecurringJobs(): Promise<void> {
    // This would be called periodically to start scheduled jobs
    const now = new Date();
    const scheduledJobs = await storage.getScrapingJobs();
    
    const jobsToStart = scheduledJobs.filter(job => 
      job.status === "pending" && 
      job.scheduledFor && 
      job.scheduledFor <= now
    );

    for (const job of jobsToStart) {
      this.startJob(job.id);
    }
  }

  // Health check for running jobs
  async checkJobHealth(): Promise<void> {
    const now = new Date();
    const maxJobDuration = 2 * 60 * 60 * 1000; // 2 hours

    for (const [jobId, runningJob] of this.runningJobs.entries()) {
      const duration = now.getTime() - runningJob.startTime.getTime();
      
      if (duration > maxJobDuration) {
        console.warn(`Job ${jobId} has been running for ${duration / 1000 / 60} minutes. Checking status...`);
        
        // Optionally kill long-running jobs
        // this.stopJob(jobId);
      }
    }
  }
}

export const scraperManager = new ScraperManager();

// Start periodic tasks
setInterval(() => {
  scraperManager.scheduleRecurringJobs();
}, 60000); // Check every minute

setInterval(() => {
  scraperManager.checkJobHealth();
}, 300000); // Check every 5 minutes
