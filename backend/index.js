// server.js
import express from "express";
import axios from "axios";
import cors from "cors";
import { GoogleGenerativeAI } from "@google/generative-ai";

const app = express();
const PORT = 5000;

// ✅ Middleware
app.use(cors());
app.use(express.json());

// 🔑 Replace with your Gemini API Key
const API_KEY = "YOUR_GEMINI_API_KEY";
const genAI = new GoogleGenerativeAI(API_KEY);

/**
 * Utility to convert GitHub blob URL → raw file URL
 */
function toRawUrl(githubUrl) {
  return githubUrl
    .replace("github.com", "raw.githubusercontent.com")
    .replace("/blob/", "/");
}

/**
 * Fetch code from a raw GitHub file URL
 */
async function generateTestCases(code) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
You are an expert software testing assistant.
You will be provided with one or more source code files from a GitHub repository.

### Task:
1. Analyze all provided files together:
${code}

2. Based on the detected language and framework, choose an appropriate testing framework:
   - Python automation → Selenium, PyTest, or unittest
   - Java → JUnit or TestNG
   - JavaScript/React → Jest, Mocha, Cypress
   - Other → Choose the most relevant standard testing framework

3. Generate **multiple test case suggestions** (summaries only at first). Each summary should:
   - Have a short, descriptive title
   - Briefly explain what the test will verify
   - Include the type of test (unit, integration, UI, etc.)

4. Output these summaries as a JSON array in the format:
[
  {
    "title": "Example Test Title",
    "description": "What this test will verify",
    "type": "Unit/UI/Integration Test"
  }
]

### Important:
- Only generate summaries first unless explicitly told to generate code.
- Be concise and professional in summaries.
- The generated test cases should work with minimal modification.
`;

  try {
    const result = await model.generateContent(prompt);
    let output = result.response.text().trim();

    // Remove markdown code fences
    output = output.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      // Try normal parsing
      parsed = JSON.parse(output);
    } catch {
      // Try extracting first valid JSON array from text
      const match = output.match(/\[[\s\S]*\]/);
      if (match) {
        try {
          parsed = JSON.parse(match[0]);
        } catch {
          parsed = [];
        }
      } else {
        parsed = [];
      }
    }

    return parsed;
  } catch (err) {
    console.error("generateTestCases error:", err);
    return []; // fallback
  }
}


/**
 * Generate test case summaries using Gemini
 */
// For raw code
async function generateTestCasesFromCode(code) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
You are an expert software testing assistant.
Analyze the following code:

${code}

Generate **multiple test case summaries** as JSON array:
[
  { "title": "...", "description": "...", "type": "Unit/Integration/UI" }
]
Only summaries, no actual test code.
`;

  const result = await model.generateContent(prompt);
  return result.response.text();
}


// ==========================
// 📌 API ROUTES
// ==========================

// 1️⃣ Fetch repos from a GitHub profile
app.post("/", async (req, res) => {
  const { profileUrl } = req.body;

  if (!profileUrl || !profileUrl.includes("github.com")) {
    return res.status(400).json({ error: "Invalid GitHub profile URL." });
  }

  const username = profileUrl.split("github.com/")[1]?.split("/")[0];
  if (!username) {
    return res.status(400).json({ error: "Could not extract GitHub username." });
  }

  try {
    const response = await axios.get(`https://api.github.com/users/${username}/repos`);
    const repos = response.data.map(repo => ({
      name: repo.name,
      url: repo.html_url,
    }));
    res.json(repos);
  } catch (error) {
    console.error("Error fetching repos:", error.message);
    res.status(500).json({ error: "Failed to fetch repositories." });
  }
});

// 2️⃣ Fetch file structure of a GitHub repo
app.post("/display_file", async (req, res) => {
  const { githubRepoUrl } = req.body;

  if (!githubRepoUrl) {
    return res.status(400).json({ error: "GitHub repository URL is required." });
  }

  try {
    const cleanUrl = githubRepoUrl.replace(/\/+$/, "");
    const match = cleanUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (!match) {
      return res.status(400).json({ error: "Invalid GitHub repository URL format." });
    }

    const owner = match[1];
    const repo = match[2];

    // Get default branch
    const repoInfo = await axios.get(`https://api.github.com/repos/${owner}/${repo}`);
    const branch = repoInfo.data.default_branch;

    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`;
    const response = await axios.get(apiUrl, {
      headers: { Accept: "application/vnd.github.v3+json" },
    });

    res.json({
      message: `Fetched file structure of ${repo}`,
      files: response.data.tree.filter(item => item.type === "blob"),
    });
  } catch (error) {
    console.error("Error fetching file structure:", error.message);
    res.status(500).json({ error: "Failed to fetch file structure." });
  }
});

// 3️⃣ Generate AI test case summaries
app.post("/generate-tests", async (req, res) => {
  try {
    const { code } = req.body;

    if (!code || typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ error: "Code is required" });
    }

    try {
      const testCases = await generateTestCasesFromCode(code);
      res.json({ success: true, testCases });
    } catch (err) {
      console.error("Generation error:", err);
      res.status(500).json({ error: "Failed to generate test cases" });
    }
  } catch (error) {
    console.error("Error:", error.message);
    res.status(500).json({ error: "Failed to process request" });
  }
});



// ==========================
// 🚀 Start server
// ==========================
app.listen(PORT, () => {
  console.log(`✅ Server running at: http://localhost:${PORT}`);
});
