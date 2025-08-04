# LangChain JS AI Demos

This repository is a personal playground for experimenting with **LangChain.js** and other AI tools.  
It includes small demo scripts for testing agents, RAG (Retrieval-Augmented Generation), API integrations, and local LLMs with Ollama.

## 🚀 What’s Inside

- **`rag.js`**  
  Demo of a simple Retrieval-Augmented Generation (RAG) pipeline.  
  Uses a vector store to retrieve context and improve LLM responses.

- **`calculator-agent.js`**  
  Example of an **Agent** with a custom calculator tool.  
  Shows how an LLM can reason and call tools dynamically.

- **`api.js`**  
  Calls external APIs (like GitHub, Codeforces, and LeetCode), then asks the LLM to summarize results into structured JSON.

- **`ollama.js`**  
  Demonstrates calling a **local model** with Ollama (e.g. Gemma 3B).  
  Includes both single-response and streaming examples.
