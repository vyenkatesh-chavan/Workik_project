import { useState, useRef, useEffect } from "react";
import { Send, Copy } from "lucide-react";

const FarmToTableChat = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [codeInput, setCodeInput] = useState("");
  const [generatingAnswer, setGeneratingAnswer] = useState(false);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory, generatingAnswer]);

  async function TestCaseGenerator(e) {
    e.preventDefault();
    if (!codeInput.trim()) return;

    setGeneratingAnswer(true);
    const currentCode = codeInput;
    setCodeInput("");

    setChatHistory((prev) => [
      ...prev,
      { type: "question", content: currentCode },
    ]);

    try {
      const prompt = `
You are an expert software testing assistant.

You will be given frontend or backend source code (React, Node.js, Express, Mongoose, etc.).

Your task:

1. Analyze the given source code snippet carefully.

2. Detect the programming language, framework, and key functionality.

3. Based on this analysis, select the most appropriate testing frameworks (unit, integration, UI, e2e, etc.):

   - React → Jest, React Testing Library, Cypress
   - Node.js/Express → Jest, Mocha, Supertest
   - Mongoose (MongoDB) → Jest, Supertest, integration testing tools
   - Others → pick relevant mainstream testing frameworks.

4. Generate multiple test case suggestions (only summaries), each including:

   - A concise, descriptive title
   - A brief explanation of what the test will verify
   - The type of test (Unit, Integration, UI, e2e, etc.)

5. Format the output as a JSON array with this structure:

[
  {
    "title": "Descriptive test case title",
    "description": "Summary of what this test will verify",
    "type": "Unit/UI/Integration/E2E Test"
  }
]

Ensure the test cases cover:

- Input validation
- Edge cases
- API interactions (if any)
- State and UI updates
- Error handling and exceptions
- Security concerns (authentication, authorization)

---

Source code to analyze:

${currentCode}
      `;

      const response = await fetch(
         `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=AIzaSyDIxYLzYWYYRv_Me8ALPfxAYCo6GmU6d2I`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await response.json();
      const aiResponse =
        data.candidates?.[0]?.content?.parts?.[0]?.text || "No response.";

      setChatHistory((prev) => [
        ...prev,
        { type: "answer", content: aiResponse },
      ]);
    } catch (error) {
      console.error(error);
      setChatHistory((prev) => [
        ...prev,
        { type: "answer", content: "❌ Error generating test cases." },
      ]);
    }

    setGeneratingAnswer(false);
  }

  const formatText = (text) =>
    text.split("\n").map((line, i) => (
      <span key={i}>
        {line}
        {i !== text.split("\n").length - 1 && <br />}
      </span>
    ));

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-green-50 via-lime-100 to-emerald-50">
      <div className="h-full max-w-5xl mx-auto flex flex-col p-4">
        {/* Header */}
        <header className="text-center py-4 border-b border-green-200">
          <h1 className="text-4xl font-extrabold text-green-700 tracking-tight">
            🧪 Test Case Generator
          </h1>
          <p className="text-green-600 mt-1 text-sm">
            Paste your code, and get test case suggestions instantly!
          </p>
        </header>

        {/* Chat Area */}
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto mb-4 rounded-lg bg-white shadow-lg p-4 space-y-4 transition-all duration-300"
        >
          {chatHistory.map((chat, index) => (
            <div
              key={index}
              className={`flex ${
                chat.type === "question" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-xl shadow-sm relative group ${
                  chat.type === "question"
                    ? "bg-green-600 text-white rounded-br-none"
                    : "bg-green-50 text-gray-800 rounded-bl-none"
                }`}
              >
                {formatText(chat.content)}

                {chat.type === "answer" && (
                  <button
                    onClick={() => copyToClipboard(chat.content)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Copy to clipboard"
                  >
                    <Copy
                      size={16}
                      className="text-gray-500 hover:text-green-600"
                    />
                  </button>
                )}
              </div>
            </div>
          ))}

          {generatingAnswer && (
            <div className="flex justify-start">
              <div className="inline-block bg-green-50 p-3 rounded-lg animate-pulse">
                Generating test cases... 🧪
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={TestCaseGenerator}
          className="bg-white rounded-lg shadow-md p-4 border border-green-200"
        >
          <div className="flex gap-2">
            <textarea
              required
              className="flex-1 border border-green-300 rounded-lg p-3 focus:border-green-500 focus:ring-2 focus:ring-green-400 resize-none transition-all duration-200"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Paste your source code here..."
              rows="4"
            />
            <button
              type="submit"
              className={`px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-1 shadow-md ${
                generatingAnswer ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={generatingAnswer}
            >
              <Send className="w-5 h-5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FarmToTableChat;
