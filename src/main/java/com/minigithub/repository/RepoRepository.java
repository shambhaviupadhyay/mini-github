package com.minigithub.repository;

import com.minigithub.model.Repo;
import com.minigithub.model.User;
import com.minigithub.model.Visibility;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RepoRepository extends JpaRepository<Repo, Long> {
    List<Repo> findByOwnerOrderByCreatedAtDesc(User owner);

    List<Repo> findByVisibilityOrderByCreatedAtDesc(Visibility visibility);

    boolean existsByOwnerAndName(User owner, String name);
}
