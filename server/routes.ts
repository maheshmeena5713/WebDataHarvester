import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertInstitutionSchema, 
  insertExhibitionSchema, 
  insertScrapingJobSchema, 
  insertErrorLogSchema 
} from "@shared/schema";
import { spawn } from "child_process";
import { z } from "zod";
import path from "path";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Dashboard API
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/dashboard/recent-activity", async (req, res) => {
    try {
      const recentJobs = await storage.getScrapingJobs();
      const recentErrors = await storage.getRecentErrors(5);
      
      const activity = [
        ...recentJobs.slice(0, 5).map(job => ({
          id: job.id,
          type: "job",
          title: `${job.status === "completed" ? "Completed" : "Processing"} scraping job`,
          message: `Job for institution ${job.institutionId} - ${job.foundExhibitions} exhibitions found`,
          timestamp: job.updatedAt,
          status: job.status,
        })),
        ...recentErrors.map(error => ({
          id: error.id,
          type: "error",
          title: `${error.errorType} error`,
          message: error.message,
          timestamp: error.createdAt,
          status: error.status,
        }))
      ].sort((a, b) => {
        const dateA = a.timestamp ? new Date(a.timestamp) : new Date(0);
        const dateB = b.timestamp ? new Date(b.timestamp) : new Date(0);
        return dateB.getTime() - dateA.getTime();
      });

      res.json(activity.slice(0, 10));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent activity" });
    }
  });

  // Institutions API
  app.get("/api/institutions", async (req, res) => {
    try {
      const institutions = await storage.getInstitutions();
      res.json(institutions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch institutions" });
    }
  });

  app.get("/api/institutions/top", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const institutions = await storage.getTopInstitutions(limit);
      res.json(institutions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch top institutions" });
    }
  });

  app.get("/api/institutions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const institution = await storage.getInstitution(id);
      if (!institution) {
        return res.status(404).json({ error: "Institution not found" });
      }
      res.json(institution);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch institution" });
    }
  });

  app.post("/api/institutions", async (req, res) => {
    try {
      const validatedData = insertInstitutionSchema.parse(req.body);
      const institution = await storage.createInstitution(validatedData);
      res.status(201).json(institution);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid institution data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create institution" });
    }
  });

  app.put("/api/institutions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertInstitutionSchema.partial().parse(req.body);
      const institution = await storage.updateInstitution(id, validatedData);
      res.json(institution);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid institution data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update institution" });
    }
  });

  app.delete("/api/institutions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteInstitution(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete institution" });
    }
  });

  // Exhibitions API
  app.get("/api/exhibitions", async (req, res) => {
    try {
      const institutionId = req.query.institutionId ? parseInt(req.query.institutionId as string) : undefined;
      const exhibitions = await storage.getExhibitions(institutionId);
      res.json(exhibitions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exhibitions" });
    }
  });

  app.get("/api/exhibitions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const exhibition = await storage.getExhibition(id);
      if (!exhibition) {
        return res.status(404).json({ error: "Exhibition not found" });
      }
      res.json(exhibition);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exhibition" });
    }
  });

  app.post("/api/exhibitions", async (req, res) => {
    try {
      const validatedData = insertExhibitionSchema.parse(req.body);
      const exhibition = await storage.createExhibition(validatedData);
      res.status(201).json(exhibition);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid exhibition data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create exhibition" });
    }
  });

  // Scraping Jobs API
  app.get("/api/scraping-jobs", async (req, res) => {
    try {
      const institutionId = req.query.institutionId ? parseInt(req.query.institutionId as string) : undefined;
      const jobs = await storage.getScrapingJobs(institutionId);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch scraping jobs" });
    }
  });

  app.get("/api/scraping-jobs/active", async (req, res) => {
    try {
      const jobs = await storage.getActiveScrapingJobs();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active scraping jobs" });
    }
  });

  app.post("/api/scraping-jobs", async (req, res) => {
    try {
      const validatedData = insertScrapingJobSchema.parse(req.body);
      const job = await storage.createScrapingJob({
        ...validatedData,
        status: "pending",
        progress: 0,
      });
      
      // Start the scraping job
      startScrapingJob(job.id);
      
      res.status(201).json(job);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid job data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create scraping job" });
    }
  });

  app.put("/api/scraping-jobs/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const job = await storage.updateScrapingJob(id, updates);
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to update scraping job" });
    }
  });

  app.post("/api/scraping-jobs/:id/pause", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const job = await storage.updateScrapingJob(id, { status: "paused" });
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to pause scraping job" });
    }
  });

  app.post("/api/scraping-jobs/:id/resume", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const job = await storage.updateScrapingJob(id, { status: "running" });
      startScrapingJob(id);
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to resume scraping job" });
    }
  });

  app.post("/api/scraping-jobs/:id/stop", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const job = await storage.updateScrapingJob(id, { 
        status: "failed",
        completedAt: new Date(),
      });
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to stop scraping job" });
    }
  });

  // Error Logs API
  app.get("/api/error-logs", async (req, res) => {
    try {
      const institutionId = req.query.institutionId ? parseInt(req.query.institutionId as string) : undefined;
      const errors = await storage.getErrorLogs(institutionId);
      res.json(errors);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch error logs" });
    }
  });

  app.get("/api/error-logs/recent", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const errors = await storage.getRecentErrors(limit);
      res.json(errors);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent errors" });
    }
  });

  app.post("/api/error-logs", async (req, res) => {
    try {
      const validatedData = insertErrorLogSchema.parse(req.body);
      const errorLog = await storage.createErrorLog(validatedData);
      res.status(201).json(errorLog);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid error log data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create error log" });
    }
  });

  app.put("/api/error-logs/:id/resolve", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const errorLog = await storage.updateErrorLog(id, { 
        status: "resolved",
        resolvedAt: new Date(),
      });
      res.json(errorLog);
    } catch (error) {
      res.status(500).json({ error: "Failed to resolve error" });
    }
  });

  // Data Export API
  app.get("/api/export/exhibitions", async (req, res) => {
    try {
      const format = req.query.format as string || "json";
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
      
      let exhibitions;
      if (startDate && endDate) {
        exhibitions = await storage.getExhibitionsByDateRange(startDate, endDate);
      } else {
        exhibitions = await storage.getExhibitions();
      }

      if (format === "csv") {
        const csv = convertToCSV(exhibitions);
        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", "attachment; filename=exhibitions.csv");
        res.send(csv);
      } else {
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Content-Disposition", "attachment; filename=exhibitions.json");
        res.json(exhibitions);
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to export exhibitions" });
    }
  });

  // System Status API
  app.get("/api/system/status", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      const activeJobs = await storage.getActiveScrapingJobs();
      const recentErrors = await storage.getRecentErrors(5);
      
      const status = {
        isOnline: true,
        stats,
        activeJobs: activeJobs.length,
        recentErrorsCount: recentErrors.length,
        lastUpdate: new Date(),
      };
      
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch system status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function to start scraping job
async function startScrapingJob(jobId: number) {
  try {
    const job = await storage.getScrapingJob(jobId);
    if (!job) return;

    if (!job.institutionId) return;
    const institution = await storage.getInstitution(job.institutionId);
    if (!institution) return;

    // Update job status to running
    await storage.updateScrapingJob(jobId, { 
      status: "running",
      startedAt: new Date(),
    });

    // Start Python scraper
    const scraperPath = path.join(process.cwd(), "server", "scrapers", "python-scraper.py");
    const pythonProcess = spawn("python3", [
      scraperPath,
      "--job-id", jobId.toString(),
      "--institution-url", institution.website,
      "--institution-id", institution.id.toString(),
    ]);

    pythonProcess.stdout.on("data", (data) => {
      console.log(`Scraper output: ${data}`);
    });

    pythonProcess.stderr.on("data", (data) => {
      console.error(`Scraper error: ${data}`);
    });

    pythonProcess.on("close", async (code) => {
      const status = code === 0 ? "completed" : "failed";
      await storage.updateScrapingJob(jobId, {
        status,
        completedAt: new Date(),
        progress: code === 0 ? 100 : job.progress,
      });
    });

  } catch (error) {
    console.error("Failed to start scraping job:", error);
    await storage.updateScrapingJob(jobId, {
      status: "failed",
      completedAt: new Date(),
    });
  }
}

// Helper function to convert data to CSV
function convertToCSV(data: any[]): string {
  if (data.length === 0) return "";
  
  const headers = Object.keys(data[0]);
  const csvHeaders = headers.join(",");
  
  const csvRows = data.map(row => 
    headers.map(header => {
      const value = row[header];
      if (typeof value === "string" && value.includes(",")) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(",")
  );
  
  return [csvHeaders, ...csvRows].join("\n");
}
