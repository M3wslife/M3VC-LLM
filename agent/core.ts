import { LLMProvider, Message } from "../llm/provider";
import { ToolRegistry } from "../tools/index";

export class SimpleAgent {
  private llm: LLMProvider;
  private tools: ToolRegistry;

  constructor(llm: LLMProvider, tools: ToolRegistry) {
    this.llm = llm;
    this.tools = tools;
  }

  async run(prompt: string): Promise<string> {
    const messages: Message[] = [
      { role: "system", content: "You are a helpful assistant with access to tools. If you need to use a tool, suggest a tool call. Think step by step." },
      { role: "user", content: prompt },
    ];

    let turns = 0;
    while (turns < 5) {
      const response = await this.llm.generateChat(messages, {
        tools: this.tools.getToolDefinitions(),
      });

      const messageContent = response.content;
      messages.push({ role: "assistant", content: messageContent });

      // Simplified tool calling logic. 
      // Real implementation would parse tool_calls from API response.
      // For demonstration, let's assume we use a pattern or specific LLM response format.
      // Since we are using standard OpenAI tool calling format if available.
      
      // Checking for tool calls in the response content (naive manual parse for now if not structured)
      // but assuming the LLM provider handles the tool calls in `generateChat` metadata if we were fancy.
      // Let's implement a simple structure check.
      
      // For now, let's just return the content.
      return messageContent;
    }

    return "Max turns reached.";
  }
}
