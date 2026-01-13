import { pgTable, text, serial, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const resumes = pgTable("resumes", {
  id: serial("id").primaryKey(),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  parsedContent: text("parsed_content"), // Extracted text
  analysis: jsonb("analysis").$type<{
    score: number;
    skills: string[];
    missingSkills: string[];
    atsScore: number;
    formattingIssues: string[];
    improvements: string[];
  }>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const jobMatches = pgTable("job_matches", {
  id: serial("id").primaryKey(),
  resumeId: integer("resume_id").notNull(),
  jobDescription: text("job_description").notNull(),
  matchScore: integer("match_score").notNull(),
  matchedSkills: text("matched_skills").array(),
  missingSkills: text("missing_skills").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertResumeSchema = createInsertSchema(resumes).omit({ 
  id: true, 
  createdAt: true,
  analysis: true 
});

export const insertJobMatchSchema = createInsertSchema(jobMatches).omit({ 
  id: true, 
  createdAt: true,
  matchScore: true,
  matchedSkills: true,
  missingSkills: true
});

export type Resume = typeof resumes.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type JobMatch = typeof jobMatches.$inferSelect;
export type InsertJobMatch = z.infer<typeof insertJobMatchSchema>;
