package com.minigithub.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "commits")
@Getter
@Setter
@NoArgsConstructor
public class Commit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "repo_id")
    private Repo repo;

    @Column(nullable = false)
    private String message;

    @Column(nullable = false)
    private String author;

    @Column(nullable = false)
    private String filePath;

    /** ADDED, UPDATED or DELETED */
    @Column(nullable = false, length = 10)
    private String action;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}
