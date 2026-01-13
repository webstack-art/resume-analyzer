import { db } from "./db";
import { 
  resumes, jobMatches, 
  type Resume, type InsertResume, 
  type JobMatch, type InsertJobMatch 
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Resume operations
  createResume(resume: InsertResume): Promise<Resume>;
  getResume(id: number): Promise<Resume | undefined>;
  getResumes(): Promise<Resume[]>;
  updateResumeAnalysis(id: number, analysis: any): Promise<Resume | undefined>;

  // Job Match operations
  createJobMatch(match: InsertJobMatch): Promise<JobMatch>;
  getJobMatches(resumeId: number): Promise<JobMatch[]>;
}

export class DatabaseStorage implements IStorage {
  async createResume(insertResume: InsertResume): Promise<Resume> {
    const [resume] = await db.insert(resumes).values(insertResume).returning();
    return resume;
  }

  async getResume(id: number): Promise<Resume | undefined> {
    const [resume] = await db.select().from(resumes).where(eq(resumes.id, id));
    return resume;
  }

  async getResumes(): Promise<Resume[]> {
    return await db.select().from(resumes);
  }

  async updateResumeAnalysis(id: number, analysis: any): Promise<Resume | undefined> {
    const [updated] = await db.update(resumes)
      .set({ analysis })
      .where(eq(resumes.id, id))
      .returning();
    return updated;
  }

  async createJobMatch(match: InsertJobMatch): Promise<JobMatch> {
    const [jobMatch] = await db.insert(jobMatches).values(match).returning();
    return jobMatch;
  }

  async getJobMatches(resumeId: number): Promise<JobMatch[]> {
    return await db.select()
      .from(jobMatches)
      .where(eq(jobMatches.resumeId, resumeId));
  }
}

export const storage = new DatabaseStorage();
