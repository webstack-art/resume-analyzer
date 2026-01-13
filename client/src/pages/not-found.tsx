import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4">
      <div className="text-center space-y-6 bg-white p-12 rounded-3xl border border-slate-100 shadow-xl max-w-md w-full">
        <div className="h-20 w-20 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="h-10 w-10 text-red-500" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold text-slate-900">404</h1>
          <h2 className="text-xl font-bold text-slate-700">Page Not Found</h2>
          <p className="text-slate-500">
            The page you are looking for doesn't exist or has been moved.
          </p>
        </div>

        <Link href="/" className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-slate-900 text-white font-bold shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:-translate-y-0.5 transition-all w-full">
          Return Home
        </Link>
      </div>
    </div>
  );
}
