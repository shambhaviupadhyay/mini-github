import { useEffect, useState } from "react";
import api, { errorMessage } from "../api.js";
import RepoList from "../components/RepoList.jsx";

export default function Explore() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/repos/explore")
      .then((res) => setRepos(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container">
      <div className="page-head"><h1>Explore public repositories</h1></div>
      {error && <div className="error" role="alert">{error}</div>}
      {loading ? <p className="muted">Loading…</p> : (
        <RepoList repos={repos} showOwner empty="No public repositories yet." />
      )}
    </main>
  );
}
