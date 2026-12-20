package com.minigithub.dto;

import com.minigithub.model.Visibility;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

/** All request/response payloads live here so entities are never exposed over the API. */
public final class Dto {

    private Dto() {
    }

    public record RegisterRequest(
            @NotBlank @Size(min = 3, max = 30)
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "use only letters, numbers, - and _")
            String username,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password) {
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {
    }

    public record AuthResponse(String token, String username) {
    }

    public record RepoRequest(
            @NotBlank @Size(max = 60)
            @Pattern(regexp = "^[A-Za-z0-9._-]+$", message = "use only letters, numbers, ., - and _")
            String name,
            @Size(max = 255) String description,
            Visibility visibility) {
    }

    public record RepoResponse(Long id, String name, String description, Visibility visibility,
                               String owner, long fileCount, Instant createdAt) {
    }

    public record FileRequest(
            @NotBlank @Size(max = 200) String path,
            String content,
            @NotBlank @Size(max = 200) String message) {
    }

    public record FileResponse(Long id, String path, String content, Instant updatedAt) {
    }

    public record CommitResponse(Long id, String message, String author, String filePath,
                                 String action, Instant createdAt) {
    }
}
