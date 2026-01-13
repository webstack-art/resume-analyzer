import { Link } from "wouter";
import { FileText, Calendar, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import type { Resume } from "@shared/schema";

export function ResumeCard({ resume }: { resume: Resume }) {
  const analysis = resume.analysis as any;
  const score = analysis?.score || 0;
  
  // Determine color based on score
  const scoreColor = score >= 80 ? "text-green-600 bg-green-50 border-green-200" :
                    score >= 60 ? "text-amber-600 bg-amber-50 border-amber-200" :
                    "text-red-600 bg-red-50 border-red-200";

  return (
    <Link href={`/resumes/${resume.id}`}>
      <div className="group relative bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary/20 hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden">
        
        {/* Subtle background gradient on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-transparent to-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        <div className="relative flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            
            <div>
              <h3 className="font-bold text-lg text-slate-900 line-clamp-1 group-hover:text-primary transition-colors">
                {resume.fileName}
              </h3>
              <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>
                  {resume.createdAt ? format(new Date(resume.createdAt), "MMM d, yyyy") : "Unknown Date"}
                </span>
              </div>
            </div>
          </div>

          <div className={`flex flex-col items-end px-3 py-1 rounded-lg border ${scoreColor}`}>
            <span className="text-xs font-bold uppercase tracking-wider opacity-80">ATS Score</span>
            <span className="text-2xl font-black">{score}</span>
          </div>
        </div>

        <div className="relative mt-6 pt-6 border-t border-slate-100 grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Top Skills</div>
            <div className="flex flex-wrap gap-1">
              {(analysis?.skills || []).slice(0, 3).map((skill: string) => (
                <span key={skill} className="text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                  {skill}
                </span>
              ))}
              {(analysis?.skills?.length || 0) > 3 && (
                <span className="text-xs font-medium text-slate-400 px-1">+{(analysis?.skills?.length || 0) - 3}</span>
              )}
            </div>
          </div>
          
          <div className="space-y-1 flex flex-col items-end">
             <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Status</div>
             <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
               {analysis?.formattingIssues?.length === 0 ? (
                 <><CheckCircle2 className="h-4 w-4 text-green-500" /> Great Format</>
               ) : (
                 <><AlertCircle className="h-4 w-4 text-amber-500" /> {analysis?.formattingIssues?.length || 0} Issues</>
               )}
             </div>
          </div>
        </div>
        
        <div className="absolute bottom-6 right-6 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
          <ArrowRight className="h-5 w-5 text-primary" />
        </div>
      </div>
    </Link>
  );
}
