package com.minigithub.repository;

import com.minigithub.model.Repo;
import com.minigithub.model.RepoFile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RepoFileRepository extends JpaRepository<RepoFile, Long> {
    List<RepoFile> findByRepoOrderByPathAsc(Repo repo);

    Optional<RepoFile> findByRepoAndPath(Repo repo, String path);

    long countByRepo(Repo repo);

    void deleteByRepo(Repo repo);
}
