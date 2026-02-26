import { pgTable, text, serial, integer, boolean, timestamp, json, varchar, numeric } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const institutions = pgTable("institutions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  website: text("website").notNull(),
  location: text("location").notNull(),
  country: text("country").notNull(),
  status: text("status").notNull().default("active"), // active, inactive, error
  lastScraped: timestamp("last_scraped"),
  totalExhibitions: integer("total_exhibitions").default(0),
  isActive: boolean("is_active").default(true),
  scrapingRules: json("scraping_rules"), // JSON configuration for scraping
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const exhibitions = pgTable("exhibitions", {
  id: serial("id").primaryKey(),
  institutionId: integer("institution_id").references(() => institutions.id),
  title: text("title").notNull(),
  description: text("description"),
  artist: text("artist"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  url: text("url"),
  imageUrls: json("image_urls"), // Array of image URLs
  status: text("status").default("active"), // active, ended, upcoming
  extractedAt: timestamp("extracted_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const scrapingJobs = pgTable("scraping_jobs", {
  id: serial("id").primaryKey(),
  institutionId: integer("institution_id").references(() => institutions.id),
  status: text("status").notNull(), // pending, running, completed, failed, paused
  type: text("type").notNull(), // full, incremental, validation
  progress: integer("progress").default(0), // 0-100
  totalPages: integer("total_pages").default(0),
  processedPages: integer("processed_pages").default(0),
  foundExhibitions: integer("found_exhibitions").default(0),
  errors: json("errors"), // Array of error messages
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  scheduledFor: timestamp("scheduled_for"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const errorLogs = pgTable("error_logs", {
  id: serial("id").primaryKey(),
  institutionId: integer("institution_id").references(() => institutions.id),
  scrapingJobId: integer("scraping_job_id").references(() => scrapingJobs.id),
  errorType: text("error_type").notNull(), // rate_limit, parse_error, network, validation
  message: text("message").notNull(),
  details: json("details"), // Additional error context
  severity: text("severity").notNull(), // low, medium, high, critical
  status: text("status").default("open"), // open, resolved, ignored
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const systemMetrics = pgTable("system_metrics", {
  id: serial("id").primaryKey(),
  metricName: text("metric_name").notNull(),
  value: numeric("value").notNull(),
  unit: text("unit"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Relations
export const institutionsRelations = relations(institutions, ({ many }) => ({
  exhibitions: many(exhibitions),
  scrapingJobs: many(scrapingJobs),
  errorLogs: many(errorLogs),
}));

export const exhibitionsRelations = relations(exhibitions, ({ one }) => ({
  institution: one(institutions, {
    fields: [exhibitions.institutionId],
    references: [institutions.id],
  }),
}));

export const scrapingJobsRelations = relations(scrapingJobs, ({ one, many }) => ({
  institution: one(institutions, {
    fields: [scrapingJobs.institutionId],
    references: [institutions.id],
  }),
  errorLogs: many(errorLogs),
}));

export const errorLogsRelations = relations(errorLogs, ({ one }) => ({
  institution: one(institutions, {
    fields: [errorLogs.institutionId],
    references: [institutions.id],
  }),
  scrapingJob: one(scrapingJobs, {
    fields: [errorLogs.scrapingJobId],
    references: [scrapingJobs.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertInstitutionSchema = createInsertSchema(institutions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertExhibitionSchema = createInsertSchema(exhibitions).omit({
  id: true,
  extractedAt: true,
  updatedAt: true,
}).extend({
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z.string().transform((str) => new Date(str)),
});

export const insertScrapingJobSchema = createInsertSchema(scrapingJobs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertErrorLogSchema = createInsertSchema(errorLogs).omit({
  id: true,
  createdAt: true,
});

export const insertSystemMetricSchema = createInsertSchema(systemMetrics).omit({
  id: true,
  timestamp: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Institution = typeof institutions.$inferSelect;
export type InsertInstitution = z.infer<typeof insertInstitutionSchema>;

export type Exhibition = typeof exhibitions.$inferSelect;
export type InsertExhibition = z.infer<typeof insertExhibitionSchema>;

export type ScrapingJob = typeof scrapingJobs.$inferSelect;
export type InsertScrapingJob = z.infer<typeof insertScrapingJobSchema>;

export type ErrorLog = typeof errorLogs.$inferSelect;
export type InsertErrorLog = z.infer<typeof insertErrorLogSchema>;

export type SystemMetric = typeof systemMetrics.$inferSelect;
export type InsertSystemMetric = z.infer<typeof insertSystemMetricSchema>;
