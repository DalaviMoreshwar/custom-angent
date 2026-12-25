import readline from "node:readline/promises";
import { ChatGroq } from "@langchain/groq";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import {
  MemorySaver,
  MessagesAnnotation,
  StateGraph,
} from "@langchain/langgraph";
import { TavilySearch } from "@langchain/tavily";

const checkpointer = new MemorySaver();

const tool = new TavilySearch({
  maxResults: 3,
  topic: "general",
});

const tools: any = [tool];
const toolNode = new ToolNode(tools);

/**
 * Initialize the LLM
 */

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
}).bindTools(tools);

/**
 * LangGraph -
 * 1. Define the node function
 * 2. Build the graph
 * 3. Compile & invoke the graph
 */

async function callModal(state: any) {
  console.log("<<< LLM Call >>>");
  const response = await llm.invoke(state.messages);

  return { messages: [response] };
}

function shouldContinue(state: any) {
  const lastMessage = state.messages[state.messages.length - 1];
  if (lastMessage.tool_calls.length > 0) return "tools";

  return "__end__";
}

const workflow = new StateGraph(MessagesAnnotation)
  .addNode("agent", callModal)
  .addNode("tools", toolNode)
  .addEdge("__start__", "agent")
  .addEdge("tools", "agent")
  .addConditionalEdges("agent", shouldContinue);

const app = workflow.compile({ checkpointer });

async function main() {
  const rlInterface = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  while (true) {
    const userInput = await rlInterface.question("You: ");

    if (userInput.toLowerCase() === "/bye") break;

    const finalState = await app.invoke(
      {
        messages: [
          {
            role: "user",
            content: userInput,
          },
        ],
      },
      { configurable: { thread_id: "1 " } },
    );

    const finalMessage = finalState.messages[finalState.messages.length - 1];
    if (!finalMessage) {
      console.log("AI: No response");
      continue;
    }

    console.log(`AI: ${finalMessage.content}`);
  }

  rlInterface.close();
}

main();
