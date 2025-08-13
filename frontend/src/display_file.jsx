import React, { useState, useEffect } from "react";
import axios from "axios";

const FileStr = () => {
  const [repoList, setRepoList] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState("");
  const [files, setFiles] = useState([]);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedFile, setCopiedFile] = useState(null);

  useEffect(() => {
    const storedProfile = localStorage.getItem("profileUrl");
    if (!storedProfile) {
      alert("GitHub profile URL not found in localStorage.");
      return;
    }

    const extractedUsername = storedProfile.split("github.com/")[1]?.replace(/\/$/, "");
    setUsername(extractedUsername);

    const fetchRepos = async () => {
      setLoading(true);
      try {
        const response = await axios.post("http://localhost:5000/", {
          profileUrl: storedProfile,
        });
        setRepoList(response.data);
      } catch (error) {
        console.error("Error fetching repos:", error);
        alert("Failed to fetch repositories.");
      } finally {
        setLoading(false);
      }
    };

    fetchRepos();
  }, []);

  const handleSubmit = async () => {
    if (!selectedRepo || !username) {
      alert("Please select a repository.");
      return;
    }

    setLoading(true);
    try {
      const githubRepoUrl = `https://github.com/${username}/${selectedRepo}`;
      const response = await axios.post("http://localhost:5000/display_file", {
        githubRepoUrl,
      });
      setFiles(response.data.files);
    } catch (error) {
      console.error("Error fetching file structure:", error);
      alert("Failed to fetch file structure.");
    } finally {
      setLoading(false);
    }
  };

  const copyFileCode = async (filePath) => {
    try {
      const rawFileUrl = `https://raw.githubusercontent.com/${username}/${selectedRepo}/main/${filePath}`;
      const res = await axios.get(rawFileUrl);
      await navigator.clipboard.writeText(res.data);
      setCopiedFile(filePath);
      setTimeout(() => setCopiedFile(null), 2000);
    } catch (err) {
      console.error("Error fetching file code:", err);
      alert("Failed to copy file code.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <div className="text-2xl font-bold tracking-wide">GitHub Tools</div>
        <div className="flex space-x-6">
          <a href="#about" className="hover:text-gray-300 transition">About</a>
          <a href="/generate-tests" className="hover:text-gray-300 transition">Test Case Generator</a>
        </div>
      </nav>

      {/* Main content */}
      <div className="p-8 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">
          GitHub File Structure Viewer
        </h2>

        <div className="flex flex-col md:flex-row gap-4 items-start">
          <select
            className="p-3 border border-gray-300 rounded w-full md:w-96 shadow-sm focus:ring-2 focus:ring-blue-400"
            value={selectedRepo}
            onChange={(e) => setSelectedRepo(e.target.value)}
          >
            <option value="">Select a repository</option>
            {repoList.map((repo, index) => (
              <option key={index} value={repo.name}>
                {repo.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleSubmit}
            className="px-5 py-3 bg-blue-600 text-white rounded shadow hover:bg-blue-700 transition disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Loading..." : "Fetch File Structure"}
          </button>
        </div>

        {files.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-700">Files:</h3>
            <ul className="space-y-3">
              {files.map((file, index) => {
                const fileLink = `https://github.com/${username}/${selectedRepo}/blob/main/${file.path}`;
                return (
                  <li
                    key={index}
                    className={`p-3 border rounded flex flex-col md:flex-row md:items-center justify-between gap-3 transition ${
                      copiedFile === file.path ? "bg-green-50 border-green-300" : "bg-gray-50"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-mono text-sm break-all">{file.path}</span>
                      <a
                        href={fileLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 text-sm hover:underline"
                      >
                        View on GitHub
                      </a>
                    </div>
                    <button
                      onClick={() => copyFileCode(file.path)}
                      className={`px-3 py-1 text-sm rounded shadow transition ${
                        copiedFile === file.path
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 hover:bg-gray-300"
                      }`}
                    >
                      {copiedFile === file.path ? "Copied!" : "Copy Code"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileStr;
