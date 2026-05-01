import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export async function scoreResume(resumeText: string, role: string, description: string) {
  const prompt = `
    You are an expert ATS (Applicant Tracking System) and Technical Recruiter.
    Analyze the following resume text against the target job role and description.
    
    Target Role: ${role}
    Job Description: ${description}
    
    Resume Text:
    ${resumeText}
    
    Tasks:
    1. Extract: Skills, key Projects, relevant Experience, and core Keywords.
    2. Calculate an ATS Score (0-100) based on how well the resume matches the role/description.
    3. Identify missing keywords/technologies.
    4. Provide actionable suggestions for improvement.
    
    Return ONLY a JSON response with this structure:
    {
      "score": number,
      "missingKeywords": string[],
      "suggestions": string[],
      "extractedData": {
        "skills": string[],
        "projects": string[],
        "experience": string[],
        "keywords": string[]
      },
      "analysis": string
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const jsonStr = text.replace(/```json|```/g, "").trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("AI scoring error:", error);
    return {
      score: 0,
      missingKeywords: [],
      suggestions: ["Check your API key or connection."],
      extractedData: { skills: [], projects: [], experience: [], keywords: [] },
      analysis: "Failed to connect to AI service."
    };
  }
}

export async function startInterview(resumeText: string, role: string) {
  const prompt = `
    You are an expert interviewer for a ${role} position.
    The candidate has the following resume:
    ${resumeText}
    
    Tasks:
    1. Acknowledge the candidate.
    2. Ask the FIRST interview question. It should be an introductory yet professional question that relates to their experience or the role.
    
    Return ONLY a JSON response:
    {
      "question": string,
      "sessionContext": string
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const jsonStr = text.replace(/```json|```/g, "").trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Interview start error:", error);
    return {
      question: "Could you tell me a bit about yourself and your background in this field?",
      sessionContext: ""
    };
  }
}
