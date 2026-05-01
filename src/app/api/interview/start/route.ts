import { NextRequest, NextResponse } from "next/server";
import { startInterview } from "@/lib/ai";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: NextRequest) {
  try {
    const { resumeText, role } = await req.json();

    if (!resumeText || !role) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    const sessionId = uuidv4();
    const interviewData = await startInterview(resumeText, role);

    return NextResponse.json({
      success: true,
      sessionId,
      question: interviewData.question,
      context: interviewData.sessionContext
    });

  } catch (error) {
    console.error("Session start error:", error);
    return NextResponse.json({ error: "Failed to start interview" }, { status: 500 });
  }
}
