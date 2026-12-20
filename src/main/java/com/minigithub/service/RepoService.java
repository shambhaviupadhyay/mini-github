package com.minigithub.service;

import com.minigithub.dto.Dto.*;
import com.minigithub.model.*;
import com.minigithub.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RepoService {

    private final UserRepository users;
    private final RepoRepository repos;
    private final RepoFileRepository files;
    private final CommitRepository commits;

    // ---------- repositories ----------

    @Transactional
    public RepoResponse create(String username, RepoRequest req) {
        User owner = users.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unknown user"));
        if (repos.existsByOwnerAndName(owner, req.name())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already have a repository named " + req.name());
        }
        Repo repo = new Repo();
        repo.setName(req.name());
        repo.setDescription(req.description());
        repo.setVisibility(req.visibility() == null ? Visibility.PUBLIC : req.visibility());
        repo.setOwner(owner);
        return toResponse(repos.save(repo));
    }

    @Transactional(readOnly = true)
    public List<RepoResponse> mine(String username) {
        User owner = users.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unknown user"));
        return repos.findByOwnerOrderByCreatedAtDesc(owner).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<RepoResponse> explore() {
        return repos.findByVisibilityOrderByCreatedAtDesc(Visibility.PUBLIC).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public RepoResponse get(Long id, String username) {
        return toResponse(readable(id, username));
    }

    @Transactional
    public void delete(Long id, String username) {
        Repo repo = owned(id, username);
        commits.deleteByRepo(repo);
        files.deleteByRepo(repo);
        repos.delete(repo);
    }

    // ---------- files & commits ----------

    @Transactional(readOnly = true)
    public List<FileResponse> listFiles(Long id, String username) {
        Repo repo = readable(id, username);
        return files.findByRepoOrderByPathAsc(repo).stream().map(this::toResponse).toList();
    }

    /** Creates or updates a file and records a commit for the change. */
    @Transactional
    public FileResponse saveFile(Long id, String username, FileRequest req) {
        Repo repo = owned(id, username);
        String path = normalizePath(req.path());

        RepoFile file = files.findByRepoAndPath(repo, path).orElse(null);
        String action = "UPDATED";
        if (file == null) {
            file = new RepoFile();
            file.setRepo(repo);
            file.setPath(path);
            action = "ADDED";
        }
        file.setContent(req.content() == null ? "" : req.content());
        file.setUpdatedAt(Instant.now());
        file = files.save(file);

        recordCommit(repo, username, req.message(), path, action);
        return toResponse(file);
    }

    @Transactional
    public void deleteFile(Long id, Long fileId, String username, String message) {
        Repo repo = owned(id, username);
        RepoFile file = files.findById(fileId)
                .filter(f -> f.getRepo().getId().equals(repo.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found"));
        files.delete(file);
        String msg = (message == null || message.isBlank()) ? "Delete " + file.getPath() : message.trim();
        recordCommit(repo, username, msg, file.getPath(), "DELETED");
    }

    @Transactional(readOnly = true)
    public List<CommitResponse> listCommits(Long id, String username) {
        Repo repo = readable(id, username);
        return commits.findByRepoOrderByCreatedAtDesc(repo).stream()
                .map(c -> new CommitResponse(c.getId(), c.getMessage(), c.getAuthor(),
                        c.getFilePath(), c.getAction(), c.getCreatedAt()))
                .toList();
    }

    // ---------- helpers ----------

    /** Public repos are readable by anyone signed in; private repos only by their owner (404 hides existence). */
    private Repo readable(Long id, String username) {
        Repo repo = repos.findById(id).orElseThrow(this::notFound);
        boolean isOwner = repo.getOwner().getUsername().equals(username);
        if (repo.getVisibility() == Visibility.PRIVATE && !isOwner) {
            throw notFound();
        }
        return repo;
    }

    private Repo owned(Long id, String username) {
        Repo repo = readable(id, username);
        if (!repo.getOwner().getUsername().equals(username)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the owner can change this repository");
        }
        return repo;
    }

    private ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Repository not found");
    }

    private String normalizePath(String raw) {
        String path = raw.trim().replace('\\', '/');
        while (path.startsWith("/")) {
            path = path.substring(1);
        }
        if (path.isEmpty() || path.contains("..")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid file path, like src/App.java");
        }
        return path;
    }

    private void recordCommit(Repo repo, String author, String message, String path, String action) {
        Commit commit = new Commit();
        commit.setRepo(repo);
        commit.setAuthor(author);
        commit.setMessage(message.trim());
        commit.setFilePath(path);
        commit.setAction(action);
        commits.save(commit);
    }

    private RepoResponse toResponse(Repo r) {
        return new RepoResponse(r.getId(), r.getName(), r.getDescription(), r.getVisibility(),
                r.getOwner().getUsername(), files.countByRepo(r), r.getCreatedAt());
    }

    private FileResponse toResponse(RepoFile f) {
        return new FileResponse(f.getId(), f.getPath(), f.getContent(), f.getUpdatedAt());
    }
}
