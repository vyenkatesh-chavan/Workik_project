import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function HomePage() {
  const [profileUrl, setProfileUrl] = useState("");
  const [repos, setRepos] = useState([]);
  const [error, setError] = useState("");

  const fetchRepos = async () => {
    if (!profileUrl.trim()) {
      setError("Please enter a GitHub profile URL.");
      setRepos([]);
      return;
    }

    localStorage.setItem("profileUrl", profileUrl);

    try {
      const response = await axios.post("http://localhost:5000/", { profileUrl });
      setRepos(response.data);
      localStorage.setItem("repos", JSON.stringify(response.data));
      setError("");
    } catch (err) {
      console.error("Error fetching repositories:", err);
      const errorMessage =
        err.response?.data?.error || err.message || "Unknown error occurred";
      setError(
        `Failed to fetch repositories. Please check the URL or try again later. Error: ${errorMessage}`
      );
      setRepos([]);
    }
  };

  return (
    <>
      {/* NavBar */}
      <nav className="bg-gradient-to-r from-gray-800 via-gray-900 to-black shadow-lg">
        <div className="container mx-auto flex justify-between items-center py-4 px-6">
          <div className="text-white text-lg font-extrabold tracking-wide">
            <Link to="/" className="hover:text-blue-400 transition">
              GitHub Repo Fetcher
            </Link>
          </div>
          <div className="space-x-4">
            <Link
              to="/"
              className="text-gray-300 hover:text-white transition font-medium"
            >
              Home
            </Link>
            <Link
              to="/display_file"
              className="text-gray-300 hover:text-white transition font-medium"
            >
              File
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="p-8 font-sans max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">
          GitHub Repo Fetcher
        </h2>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <input
            type="text"
            value={profileUrl}
            onChange={(e) => setProfileUrl(e.target.value)}
            placeholder="Enter GitHub profile URL"
            className="flex-1 p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={fetchRepos}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition"
          >
            Fetch Repos
          </button>
        </div>

        {error && (
          <p className="text-red-500 mt-4 text-center font-medium">{error}</p>
        )}

        <ul className="mt-6 space-y-3">
          {repos.map((repo, index) => (
            <li
              key={index}
              className="bg-white p-4 rounded-lg shadow hover:shadow-md transition border border-gray-100"
            >
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                {repo.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export default HomePage;
