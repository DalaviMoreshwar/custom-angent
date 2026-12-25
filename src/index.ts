import readline from "node:readline/promises";
import { app } from "./config.js";

async function main() {
  const rlInterface = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  while (true) {
    const userInput = await rlInterface.question("<< Me: ");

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

    console.log(`>> AI: ${finalMessage.content}`);
  }

  rlInterface.close();
}

main();
