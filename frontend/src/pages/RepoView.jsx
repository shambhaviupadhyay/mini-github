import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errorMessage } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { fmtDateTime } from "../format.js";

export default function RepoView() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [repo, setRepo] = useState(null);
  const [files, setFiles] = useState([]);
  const [commits, setCommits] = useState([]);
  const [tab, setTab] = useState("files");
  const [selectedId, setSelectedId] = useState(null);
  const [editor, setEditor] = useState(null); // { path, content, message, isNew }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [r, f, c] = await Promise.all([
        api.get(`/repos/${id}`),
        api.get(`/repos/${id}/files`),
        api.get(`/repos/${id}/commits`),
      ]);
      setRepo(r.data);
      setFiles(f.data);
      setCommits(c.data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (!repo) {
    return (
      <main className="container">
        {error ? (
          <>
            <div className="error" role="alert">{error}</div>
            <p><Link to="/dashboard">Back to your repositories</Link></p>
          </>
        ) : <p className="muted">Loading…</p>}
      </main>
    );
  }

  const isOwner = repo.owner === user.username;
  const selected = files.find((f) => f.id === selectedId) || null;

  const startNew = () => {
    setEditor({ path: "", content: "", message: "", isNew: true });
    setSelectedId(null);
    setError("");
  };

  const startEdit = (file) => {
    setEditor({ path: file.path, content: file.content || "", message: "", isNew: false });
    setError("");
  };

  const change = (e) => setEditor({ ...editor, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const path = editor.path.trim();
      const message = editor.message.trim() || `${editor.isNew ? "Add" : "Update"} ${path}`;
      const { data } = await api.put(`/repos/${id}/files`, { path, content: editor.content, message });
      setEditor(null);
      setSelectedId(data.id);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const removeFile = async (file) => {
    if (!window.confirm(`Delete ${file.path}? This adds a commit.`)) return;
    try {
      await api.delete(`/repos/${id}/files/${file.id}`, { params: { message: `Delete ${file.path}` } });
      setSelectedId(null);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const removeRepo = async () => {
    if (!window.confirm(`Delete ${repo.name} and all its files and commits? This cannot be undone.`)) return;
    try {
      await api.delete(`/repos/${id}`);
      navigate("/dashboard");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <main className="container">
      <div className="page-head">
        <div>
          <h1>
            <span className="muted">{repo.owner} / </span>{repo.name}{" "}
            <span className={`badge ${repo.visibility === "PRIVATE" ? "private" : ""}`}>
              {repo.visibility === "PRIVATE" ? "Private" : "Public"}
            </span>
          </h1>
          {repo.description && <p className="muted">{repo.description}</p>}
        </div>
        {isOwner && <button className="btn danger" onClick={removeRepo}>Delete repository</button>}
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "files"} onClick={() => setTab("files")}>
          Files <span className="count">{files.length}</span>
        </button>
        <button role="tab" aria-selected={tab === "commits"} onClick={() => setTab("commits")}>
          Commits <span className="count">{commits.length}</span>
        </button>
      </div>

      {tab === "files" && (
        <div className="split">
          <aside className="filelist">
            {isOwner && <button className="btn small" onClick={startNew}>Add file</button>}
            {files.length === 0 ? (
              <p className="empty">
                {isOwner ? "This repository is empty. Add a file to make the first commit." : "This repository is empty."}
              </p>
            ) : (
              <ul>
                {files.map((f) => (
                  <li key={f.id}>
                    <button
                      className={f.id === selectedId && !editor ? "active" : ""}
                      onClick={() => { setSelectedId(f.id); setEditor(null); }}
                    >
                      {f.path}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          <section className="viewer">
            {editor ? (
              <form onSubmit={save} className="stack">
                <label className="field">File path
                  <input name="path" value={editor.path} onChange={change}
                         placeholder="src/Main.java" disabled={!editor.isNew} required autoFocus={editor.isNew} />
                </label>
                <label className="field">Content
                  <textarea name="content" className="mono" rows={16} value={editor.content}
                            onChange={change} spellCheck={false} />
                </label>
                <label className="field">Commit message
                  <input name="message" value={editor.message} onChange={change}
                         placeholder={`${editor.isNew ? "Add" : "Update"} ${editor.path || "file"}`} />
                </label>
                <div className="row">
                  <button className="btn primary" disabled={saving}>{saving ? "Committing…" : "Commit changes"}</button>
                  <button type="button" className="btn" onClick={() => setEditor(null)}>Cancel</button>
                </div>
              </form>
            ) : selected ? (
              <>
                <div className="viewer-head">
                  <strong className="mono">{selected.path}</strong>
                  {isOwner && (
                    <span className="row">
                      <button className="btn small" onClick={() => startEdit(selected)}>Edit</button>
                      <button className="btn small danger" onClick={() => removeFile(selected)}>Delete</button>
                    </span>
                  )}
                </div>
                <pre className="code">
                  {(selected.content || "").split("\n").map((line, i) => (
                    <div className="line" key={i}>
                      <span className="ln">{i + 1}</span>
                      <span>{line || " "}</span>
                    </div>
                  ))}
                </pre>
              </>
            ) : (
              <p className="empty">Select a file to view it.</p>
            )}
          </section>
        </div>
      )}

      {tab === "commits" && (
        commits.length === 0 ? <p className="empty">No commits yet.</p> : (
          <ol className="timeline">
            {commits.map((c) => (
              <li key={c.id}>
                <div className="commit-msg">{c.message}</div>
                <div className="commit-meta">
                  <span>{c.author}</span>
                  <span className={`action ${c.action.toLowerCase()}`}>{c.action.toLowerCase()}</span>
                  <span className="mono">{c.filePath}</span>
                  <span>{fmtDateTime(c.createdAt)}</span>
                </div>
              </li>
            ))}
          </ol>
        )
      )}
    </main>
  );
}
