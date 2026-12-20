import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api.js";
import RepoList from "../components/RepoList.jsx";

const blank = { name: "", description: "", visibility: "PUBLIC" };

export default function Dashboard() {
  const navigate = useNavigate();
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/repos")
      .then((res) => setRepos(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/repos", form);
      navigate(`/repos/${data.id}`);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <main className="container">
      <div className="page-head">
        <h1>My repositories</h1>
        <button className="btn primary" onClick={() => { setCreating(!creating); setError(""); }}>
          {creating ? "Cancel" : "New repository"}
        </button>
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      {creating && (
        <form onSubmit={create} className="panel stack">
          <label className="field">Repository name
            <input name="name" value={form.name} onChange={change} placeholder="my-first-project" autoFocus required />
          </label>
          <label className="field">Description (optional)
            <input name="description" value={form.description} onChange={change} maxLength={255} />
          </label>
          <fieldset className="radios">
            <legend>Visibility</legend>
            <label><input type="radio" name="visibility" value="PUBLIC" checked={form.visibility === "PUBLIC"} onChange={change} /> Public: anyone signed in can view it</label>
            <label><input type="radio" name="visibility" value="PRIVATE" checked={form.visibility === "PRIVATE"} onChange={change} /> Private: only you can view it</label>
          </fieldset>
          <div><button className="btn primary">Create repository</button></div>
        </form>
      )}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        <RepoList repos={repos} empty="You have no repositories yet. Create one to make your first commit." />
      )}
    </main>
  );
}
