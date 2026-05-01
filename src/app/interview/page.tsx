"use client";

import { useState, useEffect } from "react";

export default function InterviewPage() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isInitializing, setIsInitializing] = useState(true);
  const [sessionId, setSessionId] = useState("");

  useEffect(() => {
    const initInterview = async () => {
      const resumeText = sessionStorage.getItem("resumeText");
      const role = sessionStorage.getItem("role");

      if (!resumeText || !role) return;

      try {
        const response = await fetch("/api/interview/start", {
          method: "POST",
          body: JSON.stringify({ resumeText, role }),
        });
        const data = await response.json();
        if (data.success) {
          setSessionId(data.sessionId);
          setMessages([{ role: "assistant", content: data.question }]);
        }
      } catch (error) {
        console.error("Failed to start interview:", error);
      } finally {
        setIsInitializing(false);
      }
    };

    initInterview();
  }, []);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;
    setMessages([...messages, { role: "user", content: inputValue }]);
    setInputValue("");
    // TODO: Trigger AI Response (Phase 3)
  };

  return (
    <div className="flex h-screen bg-black overflow-hidden">
      {/* Left Side: Chat Interface */}
      <div className="w-full md:w-1/2 flex flex-col border-r border-zinc-800">
        {/* Header */}
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/50">
          <div>
            <h2 className="text-xl font-bold">Interview Session</h2>
            <p className="text-sm text-zinc-500">Live AI Evaluation</p>
          </div>
          <button className="px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-all">
            End Interview
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, i) => (
            <div 
              key={i} 
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              <div className={`max-w-[80%] p-4 rounded-2xl ${
                msg.role === "user" 
                  ? "bg-indigo-600 text-white rounded-tr-none" 
                  : "bg-zinc-900 text-zinc-200 rounded-tl-none border border-zinc-800"
              }`}>
                <p className="text-sm md:text-base leading-relaxed">{msg.content}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-zinc-800 bg-zinc-950/50">
          <div className="relative flex items-center gap-3">
            <input 
              type="text"
              placeholder="Type your answer here..."
              className="flex-1 !rounded-full !py-4 !px-6"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            />
            <button 
              onClick={handleSendMessage}
              className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:bg-zinc-200 transition-all shrink-0"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Right Side: 3D Avatar (Placeholder for now) */}
      <div className="hidden md:flex md:w-1/2 bg-zinc-950 relative items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
        
        {/* Placeholder Avatar Visual */}
        <div className="flex flex-col items-center">
          <div className="w-64 h-64 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800 relative shadow-2xl shadow-indigo-500/10">
             <div className="w-48 h-48 bg-zinc-800 rounded-full animate-pulse" />
             <div className="absolute -bottom-4 px-4 py-2 bg-indigo-600 rounded-full text-xs font-bold tracking-widest uppercase shadow-lg">
               AI Interviewer Active
             </div>
          </div>
          <div className="mt-12 space-y-2 text-center">
             <p className="text-zinc-500 text-sm font-medium">Status: Listening...</p>
             <div className="flex gap-1 justify-center">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="w-1 h-4 bg-indigo-500/40 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
