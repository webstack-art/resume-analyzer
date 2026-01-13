import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { api } from "@shared/routes";
import { z } from "zod";

// Mock AI Logic
function mockAnalyzeResume(text: string) {
  // Simulate processing time
  const skills = [
    "JavaScript", "TypeScript", "React", "Node.js", "Python", 
    "SQL", "Git", "AWS", "Docker", "Team Leadership"
  ];
  const missingSkills = ["Kubernetes", "GraphQL", "Go"];
  const improvements = [
    "Add more quantifiable results in experience section.",
    "Include a summary section highlighting key achievements.",
    "Use active voice in bullet points."
  ];
  
  return {
    score: Math.floor(Math.random() * (95 - 70) + 70), // Random score 70-95
    skills: skills.sort(() => 0.5 - Math.random()).slice(0, 6),
    missingSkills: missingSkills,
    atsScore: Math.floor(Math.random() * (100 - 80) + 80),
    formattingIssues: ["Margins could be wider", "Use standard fonts"],
    improvements: improvements
  };
}

function mockMatchJob(resumeText: string, jobDescription: string) {
  const score = Math.floor(Math.random() * (98 - 60) + 60);
  const commonSkills = ["React", "TypeScript", "Communication"];
  const missing = ["Java", "Spring Boot"];
  
  return {
    matchScore: score,
    matchedSkills: commonSkills,
    missingSkills: missing
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register Object Storage routes first
  registerObjectStorageRoutes(app);

  // Resume Upload & Analysis
  // Note: Actual file upload happens via client-side to Object Storage.
  // This endpoint registers the metadata in our DB and triggers "analysis".
  app.post(api.resumes.upload.path, async (req, res) => {
    try {
      // Input expected: { fileName, fileUrl } sent as JSON body, NOT FormData
      // The frontend uploads to Object Storage, then sends metadata here.
      const schema = z.object({
        fileName: z.string(),
        fileUrl: z.string(),
      });
      
      const input = schema.parse(req.body);
      
      // 1. Create initial record
      const resume = await storage.createResume({
        fileName: input.fileName,
        fileUrl: input.fileUrl,
        parsedContent: "Mock parsed content from PDF...", 
      });

      // 2. Perform Mock Analysis immediately
      const analysis = mockAnalyzeResume("Mock content");
      const updatedResume = await storage.updateResumeAnalysis(resume.id, analysis);

      res.status(201).json(updatedResume);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input" });
      }
      console.error("Upload error:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.resumes.list.path, async (req, res) => {
    const resumes = await storage.getResumes();
    res.json(resumes);
  });

  app.get(api.resumes.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const resume = await storage.getResume(id);
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }
    res.json(resume);
  });

  app.post(api.resumes.matchJob.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { jobDescription } = req.body;
      
      const resume = await storage.getResume(id);
      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }

      const matchResult = mockMatchJob(resume.parsedContent || "", jobDescription);

      const jobMatch = await storage.createJobMatch({
        resumeId: id,
        jobDescription,
        matchScore: matchResult.matchScore,
        matchedSkills: matchResult.matchedSkills,
        missingSkills: matchResult.missingSkills
      });

      res.status(201).json(jobMatch);
    } catch (error) {
       res.status(500).json({ message: "Failed to match job" });
    }
  });

  // Seed Data
  if ((await storage.getResumes()).length === 0) {
    console.log("Seeding database...");
    await storage.createResume({
      fileName: "JohnDoe_Resume.pdf",
      fileUrl: "https://example.com/resume.pdf",
      parsedContent: "Experienced Software Engineer...",
      analysis: mockAnalyzeResume(""),
    });
  }

  return httpServer;
}
