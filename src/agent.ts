import { ChatGroq } from "@langchain/groq";
import { tools } from "./tools.js";

export const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
}).bindTools(tools);
