import { z } from "zod";
import { insertResumeSchema, insertJobMatchSchema, resumes, jobMatches } from "./schema";

export const api = {
  resumes: {
    upload: {
      method: "POST" as const,
      path: "/api/resumes",
      input: z.any(), // FormData handled manually
      responses: {
        201: z.custom<typeof resumes.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/resumes",
      responses: {
        200: z.array(z.custom<typeof resumes.$inferSelect>()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/resumes/:id",
      responses: {
        200: z.custom<typeof resumes.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
    matchJob: {
      method: "POST" as const,
      path: "/api/resumes/:id/match",
      input: z.object({ jobDescription: z.string() }),
      responses: {
        201: z.custom<typeof jobMatches.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
