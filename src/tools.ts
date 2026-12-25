import { TavilySearch } from "@langchain/tavily";
import { ToolNode } from "@langchain/langgraph/prebuilt";

const tool = new TavilySearch({
  maxResults: 3,
  topic: "general",
});

export const tools: any = [tool];
export const toolNode = new ToolNode(tools);
