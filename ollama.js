async function run() {
  try {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemma3:4b",
        prompt: "What does huggingface do? How can I use it? Answer in a five sentence.",
        stream: false
      })
    });

    const data = await res.json();
    console.log(data.response);
  } catch (error) {
    console.error("Error calling Ollama:", error);
  }
}

run();

async function stream() {
  try {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemma3:4b",
        prompt: "What does huggingface do? How can I use it? Answer in five sentences.",
        stream: true
      })
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Split into lines
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const json = JSON.parse(line);
          if (json.response) {
            process.stdout.write(json.response);
          }
        } catch {
          // ignore incomplete lines
        }
      }
    }
  } catch (error) {
    console.error("Error calling Ollama:", error);
  }
}

// stream();
