import { Link } from "react-router-dom";
import { fmtDate } from "../format.js";

export default function RepoList({ repos, showOwner = false, empty }) {
  if (repos.length === 0) return <p className="empty">{empty}</p>;

  return (
    <ul className="repo-list">
      {repos.map((r) => (
        <li key={r.id}>
          <div className="repo-main">
            <Link to={`/repos/${r.id}`} className="repo-name">
              {showOwner && <span className="muted">{r.owner} / </span>}
              {r.name}
            </Link>
            <span className={`badge ${r.visibility === "PRIVATE" ? "private" : ""}`}>
              {r.visibility === "PRIVATE" ? "Private" : "Public"}
            </span>
            {r.description && <p className="repo-desc">{r.description}</p>}
          </div>
          <div className="repo-meta">
            <span>{r.fileCount} {r.fileCount === 1 ? "file" : "files"}</span>
            <span>Created {fmtDate(r.createdAt)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
