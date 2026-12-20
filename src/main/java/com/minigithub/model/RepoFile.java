package com.minigithub.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "repo_files", uniqueConstraints = @UniqueConstraint(columnNames = {"repo_id", "path"}))
@Getter
@Setter
@NoArgsConstructor
public class RepoFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "repo_id")
    private Repo repo;

    @Column(nullable = false)
    private String path;

    @Lob
    private String content;

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();
}
