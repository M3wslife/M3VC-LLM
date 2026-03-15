import { LLMProvider, Message, LLMResponse } from "./provider";

export class OllamaProvider implements LLMProvider {
  private endpoint: string;
  private model: string;

  constructor(endpoint: string = "http://localhost:11434/api/generate", model: string = "llama3:8b") {
    this.endpoint = endpoint;
    this.model = model;
  }

  async generateText(prompt: string, options?: any): Promise<string> {
    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        prompt,
        stream: false,
        ...options,
      }),
    });
    const data = await response.json();
    return data.response || "";
  }

  async generateChat(messages: Message[], options?: any): Promise<LLMResponse> {
    // For chat, Ollama has /api/chat
    const chatEndpoint = this.endpoint.replace("/api/generate", "/api/chat");
    const response = await fetch(chatEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        messages,
        stream: false,
        ...options,
      }),
    });
    const data = await response.json();
    return {
      content: data.message?.content || "",
    };
  }

  async *streamChat(messages: Message[], options?: any): AsyncIterable<string> {
    const chatEndpoint = this.endpoint.replace("/api/generate", "/api/chat");
    const response = await fetch(chatEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        messages,
        stream: true,
        ...options,
      }),
    });

    if (!response.body) return;
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n").filter(Boolean);
      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          if (json.message?.content) {
            yield json.message.content;
          }
        } catch (e) {
          console.error("Error parsing Ollama stream chunk", e);
        }
      }
    }
  }
}
