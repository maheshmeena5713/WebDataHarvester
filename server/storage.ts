import { 
  users, institutions, exhibitions, scrapingJobs, errorLogs, systemMetrics,
  type User, type InsertUser,
  type Institution, type InsertInstitution,
  type Exhibition, type InsertExhibition, 
  type ScrapingJob, type InsertScrapingJob,
  type ErrorLog, type InsertErrorLog,
  type SystemMetric, type InsertSystemMetric
} from "@shared/schema";
import { db } from "./db-local";
import { eq, desc, and, gte, lte, count, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Institutions
  getInstitutions(): Promise<Institution[]>;
  getInstitution(id: number): Promise<Institution | undefined>;
  createInstitution(institution: InsertInstitution): Promise<Institution>;
  updateInstitution(id: number, updates: Partial<InsertInstitution>): Promise<Institution>;
  deleteInstitution(id: number): Promise<void>;
  getTopInstitutions(limit?: number): Promise<Institution[]>;

  // Exhibitions
  getExhibitions(institutionId?: number): Promise<Exhibition[]>;
  getExhibition(id: number): Promise<Exhibition | undefined>;
  createExhibition(exhibition: InsertExhibition): Promise<Exhibition>;
  updateExhibition(id: number, updates: Partial<InsertExhibition>): Promise<Exhibition>;
  deleteExhibition(id: number): Promise<void>;
  getExhibitionsByDateRange(startDate: Date, endDate: Date): Promise<Exhibition[]>;

  // Scraping Jobs
  getScrapingJobs(institutionId?: number): Promise<ScrapingJob[]>;
  getScrapingJob(id: number): Promise<ScrapingJob | undefined>;
  createScrapingJob(job: InsertScrapingJob): Promise<ScrapingJob>;
  updateScrapingJob(id: number, updates: Partial<InsertScrapingJob>): Promise<ScrapingJob>;
  deleteScrapingJob(id: number): Promise<void>;
  getActiveScrapingJobs(): Promise<ScrapingJob[]>;

  // Error Logs
  getErrorLogs(institutionId?: number): Promise<ErrorLog[]>;
  getErrorLog(id: number): Promise<ErrorLog | undefined>;
  createErrorLog(errorLog: InsertErrorLog): Promise<ErrorLog>;
  updateErrorLog(id: number, updates: Partial<InsertErrorLog>): Promise<ErrorLog>;
  deleteErrorLog(id: number): Promise<void>;
  getRecentErrors(limit?: number): Promise<ErrorLog[]>;

  // System Metrics
  getSystemMetrics(metricName?: string): Promise<SystemMetric[]>;
  createSystemMetric(metric: InsertSystemMetric): Promise<SystemMetric>;
  getLatestMetrics(): Promise<SystemMetric[]>;

  // Dashboard Data
  getDashboardStats(): Promise<{
    totalInstitutions: number;
    activeJobs: number;
    totalExhibitions: number;
    errorRate: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Institutions
  async getInstitutions(): Promise<Institution[]> {
    return await db.select().from(institutions).orderBy(desc(institutions.updatedAt));
  }

  async getInstitution(id: number): Promise<Institution | undefined> {
    const [institution] = await db.select().from(institutions).where(eq(institutions.id, id));
    return institution || undefined;
  }

  async createInstitution(institution: InsertInstitution): Promise<Institution> {
    const [newInstitution] = await db
      .insert(institutions)
      .values({ ...institution, updatedAt: new Date() })
      .returning();
    return newInstitution;
  }

  async updateInstitution(id: number, updates: Partial<InsertInstitution>): Promise<Institution> {
    const [institution] = await db
      .update(institutions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(institutions.id, id))
      .returning();
    return institution;
  }

  async deleteInstitution(id: number): Promise<void> {
    await db.delete(institutions).where(eq(institutions.id, id));
  }

  async getTopInstitutions(limit = 10): Promise<Institution[]> {
    return await db
      .select()
      .from(institutions)
      .orderBy(desc(institutions.totalExhibitions))
      .limit(limit);
  }

  // Exhibitions
  async getExhibitions(institutionId?: number): Promise<Exhibition[]> {
    const query = db.select().from(exhibitions);
    if (institutionId) {
      return await query.where(eq(exhibitions.institutionId, institutionId)).orderBy(desc(exhibitions.extractedAt));
    }
    return await query.orderBy(desc(exhibitions.extractedAt));
  }

  async getExhibition(id: number): Promise<Exhibition | undefined> {
    const [exhibition] = await db.select().from(exhibitions).where(eq(exhibitions.id, id));
    return exhibition || undefined;
  }

  async createExhibition(exhibition: InsertExhibition): Promise<Exhibition> {
    const [newExhibition] = await db
      .insert(exhibitions)
      .values(exhibition)
      .returning();
    return newExhibition;
  }

  async updateExhibition(id: number, updates: Partial<InsertExhibition>): Promise<Exhibition> {
    const [exhibition] = await db
      .update(exhibitions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(exhibitions.id, id))
      .returning();
    return exhibition;
  }

  async deleteExhibition(id: number): Promise<void> {
    await db.delete(exhibitions).where(eq(exhibitions.id, id));
  }

  async getExhibitionsByDateRange(startDate: Date, endDate: Date): Promise<Exhibition[]> {
    return await db
      .select()
      .from(exhibitions)
      .where(
        and(
          gte(exhibitions.startDate, startDate),
          lte(exhibitions.endDate, endDate)
        )
      )
      .orderBy(desc(exhibitions.startDate));
  }

  // Scraping Jobs
  async getScrapingJobs(institutionId?: number): Promise<ScrapingJob[]> {
    const query = db.select().from(scrapingJobs);
    if (institutionId) {
      return await query.where(eq(scrapingJobs.institutionId, institutionId)).orderBy(desc(scrapingJobs.createdAt));
    }
    return await query.orderBy(desc(scrapingJobs.createdAt));
  }

  async getScrapingJob(id: number): Promise<ScrapingJob | undefined> {
    const [job] = await db.select().from(scrapingJobs).where(eq(scrapingJobs.id, id));
    return job || undefined;
  }

  async createScrapingJob(job: InsertScrapingJob): Promise<ScrapingJob> {
    const [newJob] = await db
      .insert(scrapingJobs)
      .values(job)
      .returning();
    return newJob;
  }

  async updateScrapingJob(id: number, updates: Partial<InsertScrapingJob>): Promise<ScrapingJob> {
    const [job] = await db
      .update(scrapingJobs)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(scrapingJobs.id, id))
      .returning();
    return job;
  }

  async deleteScrapingJob(id: number): Promise<void> {
    await db.delete(scrapingJobs).where(eq(scrapingJobs.id, id));
  }

  async getActiveScrapingJobs(): Promise<ScrapingJob[]> {
    return await db
      .select()
      .from(scrapingJobs)
      .where(eq(scrapingJobs.status, "running"))
      .orderBy(desc(scrapingJobs.startedAt));
  }

  // Error Logs
  async getErrorLogs(institutionId?: number): Promise<ErrorLog[]> {
    const query = db.select().from(errorLogs);
    if (institutionId) {
      return await query.where(eq(errorLogs.institutionId, institutionId)).orderBy(desc(errorLogs.createdAt));
    }
    return await query.orderBy(desc(errorLogs.createdAt));
  }

  async getErrorLog(id: number): Promise<ErrorLog | undefined> {
    const [errorLog] = await db.select().from(errorLogs).where(eq(errorLogs.id, id));
    return errorLog || undefined;
  }

  async createErrorLog(errorLog: InsertErrorLog): Promise<ErrorLog> {
    const [newErrorLog] = await db
      .insert(errorLogs)
      .values(errorLog)
      .returning();
    return newErrorLog;
  }

  async updateErrorLog(id: number, updates: Partial<InsertErrorLog>): Promise<ErrorLog> {
    const [errorLog] = await db
      .update(errorLogs)
      .set(updates)
      .where(eq(errorLogs.id, id))
      .returning();
    return errorLog;
  }

  async deleteErrorLog(id: number): Promise<void> {
    await db.delete(errorLogs).where(eq(errorLogs.id, id));
  }

  async getRecentErrors(limit = 10): Promise<ErrorLog[]> {
    return await db
      .select()
      .from(errorLogs)
      .orderBy(desc(errorLogs.createdAt))
      .limit(limit);
  }

  // System Metrics
  async getSystemMetrics(metricName?: string): Promise<SystemMetric[]> {
    const query = db.select().from(systemMetrics);
    if (metricName) {
      return await query.where(eq(systemMetrics.metricName, metricName)).orderBy(desc(systemMetrics.timestamp));
    }
    return await query.orderBy(desc(systemMetrics.timestamp));
  }

  async createSystemMetric(metric: InsertSystemMetric): Promise<SystemMetric> {
    const [newMetric] = await db
      .insert(systemMetrics)
      .values(metric)
      .returning();
    return newMetric;
  }

  async getLatestMetrics(): Promise<SystemMetric[]> {
    return await db
      .select()
      .from(systemMetrics)
      .orderBy(desc(systemMetrics.timestamp))
      .limit(20);
  }

  // Dashboard Data
  async getDashboardStats() {
    const [totalInstitutionsResult] = await db
      .select({ count: count() })
      .from(institutions);

    const [activeJobsResult] = await db
      .select({ count: count() })
      .from(scrapingJobs)
      .where(eq(scrapingJobs.status, "running"));

    const [totalExhibitionsResult] = await db
      .select({ count: count() })
      .from(exhibitions);

    const [totalErrorsResult] = await db
      .select({ count: count() })
      .from(errorLogs)
      .where(eq(errorLogs.status, "open"));

    const [totalJobsResult] = await db
      .select({ count: count() })
      .from(scrapingJobs);

    const errorRate = totalJobsResult.count > 0 
      ? (totalErrorsResult.count / totalJobsResult.count) * 100 
      : 0;

    return {
      totalInstitutions: totalInstitutionsResult.count,
      activeJobs: activeJobsResult.count,
      totalExhibitions: totalExhibitionsResult.count,
      errorRate: Math.round(errorRate * 10) / 10,
    };
  }
}

export const storage = new DatabaseStorage();
