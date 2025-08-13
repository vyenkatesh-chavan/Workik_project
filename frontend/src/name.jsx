import React, { useState } from "react";
import axios from "axios";

const GitName = () => {
  const [profileUrl, setProfileUrl] = useState("");
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchRepos = async () => {
    setLoading(true);
    setError("");
    setRepos([]);

    try {
      const response = await axios.get("http://localhost:5000/github/repos", {
        params: { profile: profileUrl },
      });
      console.log(response.data); // Debugging line to check the response
      setRepos(response.data);
    } catch (err) {
      setError("Failed to fetch repositories. Check the URL and try again.",err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: "2rem" }}>
      <h2>🔗 GitHub Repository Fetcher</h2>
      <input
        type="text"
        value={profileUrl}
        placeholder="Enter GitHub profile URL"
        onChange={(e) => setProfileUrl(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
      />
      <button onClick={fetchRepos} style={{ padding: "10px 20px" }}>
        Fetch Repositories
      </button>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <ul>
        {repos.map((repo) => (
          <li key={repo.id}>
            <a href={repo.html_url} target="_blank" rel="noreferrer">
              {repo.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default GitName;
