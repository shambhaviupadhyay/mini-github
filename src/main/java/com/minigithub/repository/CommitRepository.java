package com.minigithub.repository;

import com.minigithub.model.Commit;
import com.minigithub.model.Repo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommitRepository extends JpaRepository<Commit, Long> {
    List<Commit> findByRepoOrderByCreatedAtDesc(Repo repo);

    void deleteByRepo(Repo repo);
}
