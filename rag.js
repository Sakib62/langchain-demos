// nomic embeddings (ollama), gemini llm, langchain js, pinecone vector store
// pinecone -> currently ollama [nomic-embed-text]

/*
🔹 Final Flow
1. Load PDF → split into chunks
2. Embed chunks → upsert to Pinecone
3. Query embedded
4. Pinecone finds similar chunks
5. Chunks + query → LLM
6. LLM generates final answer
*/

import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { PromptTemplate } from "@langchain/core/prompts";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { OllamaEmbeddings } from "@langchain/ollama";
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone } from "@pinecone-database/pinecone";
import "dotenv/config";
import { createStuffDocumentsChain } from "langchain/chains/combine_documents";
import { createRetrievalChain } from "langchain/chains/retrieval";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

// 1. Load PDF
const loader = new PDFLoader("Sakibul_Islam_My_CV.pdf");
const docs = await loader.load();

// 2. Split into chunks
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 50,
});
const splitDocs = await splitter.splitDocuments(docs);

// 3. Pinecone client
const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});
const index = pc.index(process.env.PINECONE_INDEX);

// 4. Embeddings
const embeddings = new OllamaEmbeddings({
  model: process.env.EMBEDDINGS_MODEL,
});

// 5. Ingest into Pinecone (run once, then comment out to avoid duplicates)
// await PineconeStore.fromDocuments(
//   splitDocs.map((doc) => ({
//     pageContent: String(doc.pageContent),
//     metadata: doc.metadata,
//   })),
//   embeddings,
//   { pineconeIndex: index, namespace: "cv" }
// );

// 6. Vector store
const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
  pineconeIndex: index,
  namespace: "cv",
});

// 7. LLM
const model = new ChatGoogleGenerativeAI({
  model: process.env.LLM_MODEL,
  apiKey: process.env.GOOGLE_API_KEY,
});

const prompt = new PromptTemplate({
  template:
    "Use the following documents to answer the question:\n\n{input}\n\n{context}",
  inputVariables: ["input", "context"],
});

// 8. Create chain
const combineDocsChain = await createStuffDocumentsChain({
  llm: model,
  prompt,
});

const retriever = vectorStore.asRetriever();

const chain = await createRetrievalChain({
  retriever,
  combineDocsChain,
});

// 9. Ask question
const query = "For what position is this CV applicable?";
const response = await chain.invoke({ input: query });
console.log(response.answer);
