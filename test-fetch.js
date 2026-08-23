fetch("http://localhost:3000/api/summary", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    document: {
      id: "123",
      fileName: "test.pdf",
      fileSize: 100,
      mimeType: "application/pdf",
      sourceKind: "pdf",
      text: "This is a test document about Next.js and Gemini API.",
      wordCount: 10,
      createdAt: "2024-01-01T00:00:00Z"
    }
  })
}).then(r => r.json()).then(console.log).catch(console.error);
