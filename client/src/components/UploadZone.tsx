import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileText, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useUploadResume } from "@/hooks/use-resumes";
import { cn } from "@/lib/utils";

export function UploadZone() {
  const { mutate: uploadResume, isPending } = useUploadResume();

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        uploadResume(acceptedFiles[0]);
      }
    },
    [uploadResume]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxFiles: 1,
    disabled: isPending,
  });

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className={cn(
          "relative group cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300 ease-out",
          isDragActive
            ? "border-primary bg-primary/5 scale-[1.02]"
            : "border-slate-200 hover:border-primary/50 hover:bg-slate-50",
          isPending && "pointer-events-none opacity-80"
        )}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
          <AnimatePresence mode="wait">
            {isPending ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                  <Loader2 className="h-16 w-16 text-primary animate-spin relative z-10" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Analyzing Resume...</h3>
                  <p className="text-slate-500 mt-1">Our AI is extracting skills and scoring your profile.</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="h-20 w-20 bg-blue-50 rounded-2xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                  {isDragActive ? (
                    <FileText className="h-10 w-10 text-primary" />
                  ) : (
                    <UploadCloud className="h-10 w-10 text-primary/80" />
                  )}
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-900">
                    {isDragActive ? "Drop it here!" : "Upload your Resume"}
                  </h3>
                  <p className="text-slate-500 max-w-sm mx-auto">
                    Drag & drop your PDF or DOCX file here, or click to browse.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                  <span>PDF</span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full" />
                  <span>DOCX</span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full" />
                  <span>Max 10MB</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
