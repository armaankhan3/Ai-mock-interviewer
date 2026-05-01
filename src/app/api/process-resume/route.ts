import { NextRequest, NextResponse } from "next/server";
import pdf from "pdf-parse";
import { scoreResume } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("resume") as File;
    const role = formData.get("role") as string;
    const description = formData.get("description") as string;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const data = await pdf(buffer);
    const resumeText = data.text;

    const atsData = await scoreResume(resumeText, role, description);
    
    return NextResponse.json({
      success: true,
      fullText: resumeText,
      atsData
    });

  } catch (error) {
    console.error("Resume processing error:", error);
    return NextResponse.json({ error: "Failed to process resume" }, { status: 500 });
  }
}
