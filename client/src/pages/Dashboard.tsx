import { Plus } from "lucide-react";
import { UploadZone } from "@/components/UploadZone";
import { ResumeCard } from "@/components/ResumeCard";
import { useResumes } from "@/hooks/use-resumes";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: resumes, isLoading } = useResumes();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10 backdrop-blur-xl bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <span className="text-white font-bold text-xl">Ai</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Resume<span className="text-primary">Analyzer</span></h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
              Help
            </button>
            <div className="h-8 w-8 rounded-full bg-slate-200 border-2 border-white shadow-sm" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <section className="mb-16">
          <div className="text-center mb-10 space-y-2">
            <h2 className="text-4xl font-extrabold text-slate-900">Analyze your resume in seconds</h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Get detailed AI feedback on ATS compatibility, skill gaps, and formatting issues.
            </p>
          </div>
          <UploadZone />
        </section>

        <section>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              Recent Analyses
              <span className="text-sm font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                {resumes?.length || 0}
              </span>
            </h3>
            
            {/* Filter buttons could go here */}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="flex justify-between items-start mb-6">
                    <Skeleton className="h-12 w-12 rounded-xl" />
                    <Skeleton className="h-10 w-16 rounded-lg" />
                  </div>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                  <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 gap-4">
                    <Skeleton className="h-10 w-full rounded-md" />
                    <Skeleton className="h-10 w-full rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          ) : resumes && resumes.length > 0 ? (
            <motion.div 
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {resumes.map((resume) => (
                <motion.div key={resume.id} variants={item}>
                  <ResumeCard resume={resume} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="h-8 w-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">No resumes yet</h3>
              <p className="text-slate-500 max-w-sm mx-auto mt-1">
                Upload your first resume above to get started with the analysis.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
