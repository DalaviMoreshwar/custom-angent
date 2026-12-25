import { MemorySaver } from "@langchain/langgraph";
import { llm } from "./agent.js";

export const checkpointer = new MemorySaver();

export async function callModal(state: any) {
  console.log("<<< LLM Call >>>");
  const response = await llm.invoke(state.messages);

  return { messages: [response] };
}

export function shouldContinue(state: any) {
  const lastMessage = state.messages[state.messages.length - 1];
  if (lastMessage.tool_calls.length > 0) return "tools";

  return "__end__";
}
