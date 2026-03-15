export type Message = {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  name?: string;
  tool_call_id?: string;
};

export type LLMResponse = {
  content: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
};

export interface LLMProvider {
  generateText(prompt: string, options?: any): Promise<string>;
  generateChat(messages: Message[], options?: any): Promise<LLMResponse>;
  streamChat(messages: Message[], options?: any): AsyncIterable<string>;
}
