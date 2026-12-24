import { ChatGroq } from "@langchain/groq";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import readline from "node:readline/promises";

/**
 * Initialize the LLM
 */

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
});

/**
 * LangGraph -
 * 1. Define the node function
 * 2. Build the graph
 * 3. Compile & invoke the graph
 */

async function callModal(state: any) {
  console.log("Calling LLM with state:", state);
  const response = await llm.invoke(state.messages);

  return { messages: [response] };
}

const workflow = new StateGraph(MessagesAnnotation)
  .addNode("Agent", callModal)
  .addEdge("__start__", "Agent");

const app = workflow.compile();

async function main() {
  const rlInterface = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  while (true) {
    const userInput = await rlInterface.question("You: ");

    if (userInput.toLowerCase() === "/bye") break;

    const finalState = await app.invoke({
      messages: [
        {
          role: "user",
          content: userInput,
        },
      ],
    });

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
