import { NextRequest, NextResponse } from "next/server";
import { OpenAIProvider } from "../../../llm/openai";
import { OllamaProvider } from "../../../llm/ollama";
import { SimpleAgent } from "../../../agent/core";
import { ToolRegistry } from "../../../tools/index";
import { CalculatorTool } from "../../../tools/calculator";

export async function POST(req: NextRequest) {
  try {
    const { prompt, provider, model, apiKey } = await req.json();

    let llm;
    if (provider === "openai") {
      llm = new OpenAIProvider(apiKey || process.env.OPENAI_API_KEY || "", model || "gpt-4o");
    } else {
      llm = new OllamaProvider("http://localhost:11434/api/generate", model || "llama3:8b");
    }

    const tools = new ToolRegistry();
    tools.register(new CalculatorTool());

    const agent = new SimpleAgent(llm, tools);
    const response = await agent.run(prompt);

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Chat API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
