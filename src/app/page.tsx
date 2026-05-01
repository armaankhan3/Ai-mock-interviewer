"use client";

import { useRouter } from "next/navigation";

interface ATSResult {
  score: number;
  missingKeywords: string[];
  suggestions: string[];
  extractedData: {
    skills: string[];
    projects: string[];
    experience: string[];
    keywords: string[];
  };
}

export default function Home() {
  const router = useRouter();
  const [role, setRole] = useState("");
  const [description, setDescription] = useState("");
  const [resume, setResume] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [atsResult, setAtsResult] = useState<ATSResult | null>(null);

  const [resumeText, setResumeText] = useState("");

  const handleStart = async () => {
    if (!role || !resume) return;

    setIsLoading(true);
    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("role", role);
    formData.append("description", description);

    try {
      const response = await fetch("/api/process-resume", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (data.success) {
        setAtsResult(data.atsData);
        setResumeText(data.fullText || ""); // Note: I need to ensure the API returns fullText
      }
    } catch (error) {
      console.error("Error processing resume:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProceed = () => {
    sessionStorage.setItem("resumeText", resumeText);
    sessionStorage.setItem("role", role);
    router.push("/interview");
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-6 overflow-hidden">
      <div className="hero-glow" />
      
      {/* Header/Logo */}
      <div className="absolute top-8 left-8 flex items-center gap-2">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <span className="font-bold text-xl text-white">AI</span>
        </div>
        <span className="text-xl font-semibold tracking-tight">Interview Pro</span>
      </div>

      <main className="w-full max-w-2xl z-10">
        {!atsResult ? (
          <>
            <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <h1 className="text-5xl md:text-6xl font-bold mb-4 gradient-text">
                Master Your Next Interview
              </h1>
              <p className="text-zinc-400 text-lg md:text-xl max-w-xl mx-auto">
                Get real-time feedback from our AI interviewer and improve your ATS score before the big day.
              </p>
            </div>

            <div className="glass-card p-8 md:p-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
              <div className="space-y-6">
                {/* Job Role Selection */}
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Target Job Role</label>
                  <select 
                    className="w-full"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="">Select a role...</option>
                    <option value="frontend">Frontend Developer</option>
                    <option value="backend">Backend Developer</option>
                    <option value="fullstack">Fullstack Developer</option>
                    <option value="mobile">Mobile App Developer</option>
                    <option value="data-scientist">Data Scientist</option>
                    <option value="product-manager">Product Manager</option>
                  </select>
                </div>

                {/* Resume Upload */}
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Upload Resume (PDF/DOC)</label>
                  <div className="relative group">
                    <input 
                      type="file" 
                      accept=".pdf,.doc,.docx"
                      className="hidden" 
                      id="resume-upload"
                      onChange={(e) => setResume(e.target.files?.[0] || null)}
                    />
                    <label 
                      htmlFor="resume-upload"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-zinc-800 rounded-2xl cursor-pointer hover:border-indigo-500/50 hover:bg-white/[0.02] transition-all"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <svg className="w-8 h-8 mb-4 text-zinc-500 group-hover:text-indigo-400 transition-colors" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
                        </svg>
                        <p className="text-sm text-zinc-400">
                          <span className="font-semibold">{resume ? resume.name : "Click to upload"}</span>
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Job Description */}
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Job Description (Optional)</label>
                  <textarea 
                    className="w-full h-32 resize-none"
                    placeholder="Paste the job description here for better ATS scoring..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                {/* Start Button */}
                <button 
                  onClick={handleStart}
                  disabled={!role || !resume || isLoading}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-xl shadow-indigo-500/10 
                    ${role && resume && !isLoading
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white' 
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : "Start Mock Interview"}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="glass-card p-10 animate-in zoom-in-95 duration-500">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-2">Resume Analyzed</h2>
              <p className="text-zinc-400">Here's how your resume stacks up for the <span className="text-white font-semibold">{role}</span> position.</p>
            </div>

            <div className="flex flex-col items-center justify-center mb-10">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-zinc-800" />
                  <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="364.42" strokeDashoffset={364.42 - (364.42 * atsResult.score) / 100} className="text-indigo-500 transition-all duration-1000 ease-out" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold">{atsResult.score}</span>
                  <span className="text-xs text-zinc-500 font-medium">ATS SCORE</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              <div>
                <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full" />
                  Missing Keywords
                </h3>
                <div className="flex flex-wrap gap-2">
                  {atsResult.missingKeywords.map(keyword => (
                    <span key={keyword} className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full" />
                  Suggestions
                </h3>
                <ul className="space-y-2">
                  {atsResult.suggestions.map((suggestion, i) => (
                    <li key={i} className="text-sm text-zinc-300 flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button 
              onClick={handleProceed}
              className="w-full py-4 bg-white text-black hover:bg-zinc-200 rounded-xl font-bold text-lg transition-all"
            >
              Proceed to Interview
            </button>
            <button 
              onClick={() => setAtsResult(null)}
              className="w-full mt-4 py-2 text-zinc-500 hover:text-zinc-300 text-sm transition-all"
            >
              Re-upload Resume
            </button>
          </div>
        )}

        <p className="text-center mt-8 text-zinc-500 text-sm">
          Powered by Advanced AI & 3D Interactive Avatars
        </p>
      </main>
    </div>
  );
}
