// Wrapper around the raw Mistral API call — used by ai-optimizer
import { chat, chatStream } from "./mistral";

export async function mistralChatRaw(
  messages: { role: string; content: string }[],
  options: { temperature?: number; maxTokens?: number }
): Promise<string> {
  return chat(
    messages.map((m) => ({ role: m.role as "system" | "user" | "assistant", content: m.content })),
    options,
  );
}

export async function mistralChatStreamRaw(
  messages: { role: string; content: string }[],
  onChunk: (text: string) => void,
  options: { temperature?: number; maxTokens?: number },
): Promise<string> {
  return chatStream(
    messages.map((m) => ({ role: m.role as "system" | "user" | "assistant", content: m.content })),
    onChunk,
    options,
  );
}
