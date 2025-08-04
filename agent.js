import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import "dotenv/config";
import { initializeAgentExecutorWithOptions } from "langchain/agents";
import { DynamicTool } from "langchain/tools";

// Setup Gemini
const llm = new ChatGoogleGenerativeAI({
  model: process.env.LLM_MODEL,
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0,
});

// Calculator Tool
const calculatorTool = new DynamicTool({
  name: "calculator",
  description: "Performs basic arithmetic operations.",
  func: async (input) => {
    try {
      const result = eval(input.trim());
      return `The result of "${input}" is ${result}`;
    } catch (error) {
      return `Error: ${error.message}`;
    }
  },
});

// Agent
const executor = await initializeAgentExecutorWithOptions(
  [calculatorTool],
  llm,
  {
    agentType: "chat-conversational-react-description",
    verbose: false,
  }
);

// Run query
const query = "What is the result of 5 + 3?";
const response = await executor.invoke({ input: query });

console.log("Final Answer:", response.output);

/*
User Query: "What is 5 + 3?"
        ↓
Agent Executor
        ↓
LLM prompt (includes tool descriptions)
        ↓
LLM decides → call calculator tool with "5 + 3"
        ↓
Calculator Tool runs eval("5 + 3") → "8"
        ↓
Calculator Tool returns result to LLM
        ↓
LLM generates final natural language response
        ↓
Agent Executor returns final answer to user
*/
