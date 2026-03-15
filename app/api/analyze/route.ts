import { NextRequest, NextResponse } from "next/server";
import { DocumentAnalyzer } from "../../../rag/analyzer";

export async function POST(req: NextRequest) {
  try {
    const { content, query } = await req.json();

    const analyzer = new DocumentAnalyzer();
    const result = await analyzer.analyze(content, query);

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Analyze API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
