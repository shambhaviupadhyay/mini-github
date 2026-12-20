package com.minigithub.controller;

import com.minigithub.dto.Dto.*;
import com.minigithub.service.RepoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/repos")
@RequiredArgsConstructor
public class RepoController {

    private final RepoService service;

    @GetMapping
    public List<RepoResponse> mine(Authentication auth) {
        return service.mine(auth.getName());
    }

    @GetMapping("/explore")
    public List<RepoResponse> explore() {
        return service.explore();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RepoResponse create(Authentication auth, @Valid @RequestBody RepoRequest request) {
        return service.create(auth.getName(), request);
    }

    @GetMapping("/{id}")
    public RepoResponse get(Authentication auth, @PathVariable Long id) {
        return service.get(id, auth.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable Long id) {
        service.delete(id, auth.getName());
    }

    @GetMapping("/{id}/files")
    public List<FileResponse> files(Authentication auth, @PathVariable Long id) {
        return service.listFiles(id, auth.getName());
    }

    /** Create or update a file; every call adds a commit. */
    @PutMapping("/{id}/files")
    public FileResponse saveFile(Authentication auth, @PathVariable Long id,
                                 @Valid @RequestBody FileRequest request) {
        return service.saveFile(id, auth.getName(), request);
    }

    @DeleteMapping("/{id}/files/{fileId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteFile(Authentication auth, @PathVariable Long id, @PathVariable Long fileId,
                           @RequestParam(required = false) String message) {
        service.deleteFile(id, fileId, auth.getName(), message);
    }

    @GetMapping("/{id}/commits")
    public List<CommitResponse> commits(Authentication auth, @PathVariable Long id) {
        return service.listCommits(id, auth.getName());
    }
}
