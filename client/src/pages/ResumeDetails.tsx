import { useParams, Link } from "wouter";
import { useState } from "react";
import { ArrowLeft, Download, Briefcase, CheckCircle, XCircle, ChevronDown, ChevronUp, Star, Search } from "lucide-react";
import { useResume, useMatchJob } from "@/hooks/use-resumes";
import { format } from "date-fns";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function ResumeDetails() {
  const params = useParams();
  const id = params.id ? parseInt(params.id) : null;
  const { data: resume, isLoading } = useResume(id);
  const { mutate: matchJob, isPending: isMatching } = useMatchJob();
  
  const [jobDescription, setJobDescription] = useState("");
  const [matchResult, setMatchResult] = useState<any>(null);

  if (isLoading) {
    return <DetailsSkeleton />;
  }

  if (!resume) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Resume not found</h2>
          <Link href="/" className="text-primary hover:underline mt-2 inline-block">Return to dashboard</Link>
        </div>
      </div>
    );
  }

  const analysis = resume.analysis as any;
  const score = analysis?.score || 0;
  
  const handleMatch = () => {
    if (!id || !jobDescription) return;
    matchJob(
      { id, jobDescription },
      {
        onSuccess: (data) => {
          setMatchResult(data);
        }
      }
    );
  };

  const chartData = [
    { name: "Score", value: score },
    { name: "Gap", value: 100 - score },
  ];

  const COLORS = ["#3b82f6", "#e2e8f0"];

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10 backdrop-blur-xl bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors font-medium">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 hover:border-slate-300 transition-all">
                <Download className="h-4 w-4" /> Export Report
             </button>
             <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary/90 shadow-lg shadow-primary/25 hover:-translate-y-0.5 transition-all">
                Start Chat
             </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{resume.fileName}</h1>
            <div className="flex items-center gap-3 mt-2 text-slate-500">
              <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider text-slate-600">PDF</span>
              <span>Uploaded on {resume.createdAt ? format(new Date(resume.createdAt), "MMMM d, yyyy 'at' h:mm a") : ""}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Analysis */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Score Card */}
            <section className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 md:gap-12">
              <div className="relative h-40 w-40 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={75}
                      startAngle={90}
                      endAngle={-270}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                   <span className="text-4xl font-black text-slate-900">{score}</span>
                   <span className="text-xs uppercase font-bold text-slate-400 tracking-widest mt-1">Score</span>
                </div>
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  {score >= 80 ? "Excellent Profile!" : score >= 60 ? "Good Start, Needs Polish" : "Needs Improvement"}
                </h3>
                <p className="text-slate-600 leading-relaxed mb-6">
                  {score >= 80 
                    ? "Your resume is well-optimized for ATS systems. It demonstrates strong impact and clear skills." 
                    : "Your resume has potential but may be getting filtered out. Focus on quantifying achievements and matching keywords."}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                     <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Skills Found</div>
                     <div className="text-xl font-bold text-slate-900">{analysis?.skills?.length || 0}</div>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                     <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Issues</div>
                     <div className="text-xl font-bold text-red-500">{analysis?.formattingIssues?.length || 0}</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Skills */}
            <section className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-blue-100 p-2 rounded-lg text-primary">
                  <Star className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Detected Skills</h3>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {analysis?.skills?.map((skill: string) => (
                  <span key={skill} className="px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-slate-700 font-medium text-sm hover:border-primary/30 hover:bg-blue-50 transition-colors">
                    {skill}
                  </span>
                ))}
                {(!analysis?.skills || analysis.skills.length === 0) && (
                   <span className="text-slate-400 italic">No skills detected. Try adding a Skills section to your resume.</span>
                )}
              </div>
            </section>

            {/* Improvements */}
            <section className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-amber-100 p-2 rounded-lg text-amber-600">
                  <Briefcase className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Recommended Improvements</h3>
              </div>

              <div className="space-y-4">
                {analysis?.improvements?.map((item: string, i: number) => (
                  <ImprovementItem key={i} text={item} index={i} />
                ))}
                 {(!analysis?.improvements || analysis.improvements.length === 0) && (
                   <div className="p-4 rounded-xl bg-green-50 border border-green-100 text-green-700 font-medium flex items-center gap-3">
                     <CheckCircle className="h-5 w-5" />
                     No major improvements detected. Great job!
                   </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Job Match */}
          <div className="space-y-8">
            <section className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm sticky top-24">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
                  <Search className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Job Match Analysis</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Paste Job Description
                  </label>
                  <textarea 
                    className="w-full h-40 rounded-xl border-slate-200 bg-slate-50 focus:bg-white p-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                    placeholder="Paste the job description here to check your compatibility..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                </div>
                
                <button 
                  onClick={handleMatch}
                  disabled={isMatching || !jobDescription}
                  className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isMatching ? "Analyzing Match..." : "Analyze Match"}
                </button>

                {/* Match Results */}
                <AnimatePresence>
                  {matchResult && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="mt-6 pt-6 border-t border-slate-100"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm font-semibold text-slate-600">Match Score</span>
                        <span className={cn(
                          "text-2xl font-black",
                          matchResult.matchScore >= 80 ? "text-green-600" :
                          matchResult.matchScore >= 50 ? "text-amber-600" : "text-red-600"
                        )}>
                          {matchResult.matchScore}%
                        </span>
                      </div>
                      
                      {/* Match Progress Bar */}
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden mb-6">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${matchResult.matchScore}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className={cn(
                            "h-full rounded-full",
                            matchResult.matchScore >= 80 ? "bg-green-500" :
                            matchResult.matchScore >= 50 ? "bg-amber-500" : "bg-red-500"
                          )}
                        />
                      </div>

                      {/* Missing Skills */}
                      {matchResult.missingSkills?.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Missing Keywords</p>
                          <div className="flex flex-wrap gap-2">
                             {matchResult.missingSkills.map((skill: string) => (
                               <span key={skill} className="px-2 py-1 bg-red-50 border border-red-100 text-red-600 text-xs rounded-md font-medium">
                                 {skill}
                               </span>
                             ))}
                          </div>
                        </div>
                      )}

                      {/* Matched Skills */}
                      {matchResult.matchedSkills?.length > 0 && (
                         <div className="mt-4">
                           <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Matched Keywords</p>
                           <div className="flex flex-wrap gap-2">
                              {matchResult.matchedSkills.map((skill: string) => (
                                <span key={skill} className="px-2 py-1 bg-green-50 border border-green-100 text-green-600 text-xs rounded-md font-medium">
                                  {skill}
                                </span>
                              ))}
                           </div>
                         </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function ImprovementItem({ text, index }: { text: string; index: number }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div 
      className={cn(
        "border rounded-xl transition-all duration-300 overflow-hidden",
        isOpen ? "border-primary/30 bg-primary/5 shadow-md" : "border-slate-100 bg-slate-50 hover:bg-white"
      )}
    >
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-start gap-3 p-4 text-left"
      >
        <span className="flex-shrink-0 h-6 w-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 shadow-sm">
          {index + 1}
        </span>
        <span className="flex-1 font-medium text-slate-800 text-sm md:text-base pr-8 relative">
           {text}
           <div className="absolute right-0 top-1 text-slate-400">
             {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
           </div>
        </span>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-4 pb-4 pl-12"
          >
            <p className="text-sm text-slate-600 leading-relaxed">
              This is a suggested improvement based on industry standards. 
              Review your resume's corresponding section and ensure you're using action verbs and quantifiable results.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <Skeleton className="h-12 w-1/3 mb-10" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-40 rounded-3xl" />
          <Skeleton className="h-96 rounded-3xl" />
        </div>
        <div className="lg:col-span-1">
          <Skeleton className="h-96 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}
