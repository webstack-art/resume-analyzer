import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// Fetch all resumes
export function useResumes() {
  return useQuery({
    queryKey: [api.resumes.list.path],
    queryFn: async () => {
      const res = await fetch(api.resumes.list.path);
      if (!res.ok) throw new Error("Failed to fetch resumes");
      return api.resumes.list.responses[200].parse(await res.json());
    },
  });
}

// Fetch single resume
export function useResume(id: number | null) {
  return useQuery({
    queryKey: [api.resumes.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.resumes.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) {
        if (res.status === 404) return null;
        throw new Error("Failed to fetch resume details");
      }
      return api.resumes.get.responses[200].parse(await res.json());
    },
  });
}

// Upload Resume
export function useUploadResume() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(api.resumes.upload.path, {
        method: api.resumes.upload.method,
        body: formData,
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to upload resume");
      }
      return api.resumes.upload.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.resumes.list.path] });
      toast({
        title: "Resume uploaded successfully",
        description: "AI analysis has started.",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.message,
      });
    },
  });
}

// Match Job Description
export function useMatchJob() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, jobDescription }: { id: number; jobDescription: string }) => {
      const url = buildUrl(api.resumes.matchJob.path, { id });
      const res = await fetch(url, {
        method: api.resumes.matchJob.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription }),
      });

      if (!res.ok) {
        throw new Error("Failed to analyze job match");
      }
      return api.resumes.matchJob.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.resumes.get.path, variables.id] });
      toast({
        title: "Job analysis complete",
        description: "See how well your resume matches this role.",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Analysis failed",
        description: error.message,
      });
    },
  });
}
