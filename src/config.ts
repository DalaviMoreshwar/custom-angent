import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { callModal, shouldContinue, checkpointer } from "./services.js";
import { toolNode } from "./tools.js";

const workflow = new StateGraph(MessagesAnnotation)
  .addNode("agent", callModal)
  .addNode("tools", toolNode)
  .addEdge("__start__", "agent")
  .addEdge("tools", "agent")
  .addConditionalEdges("agent", shouldContinue);

export const app = workflow.compile({ checkpointer });
