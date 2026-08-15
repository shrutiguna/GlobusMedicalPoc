package com.globusmedical.poc.repository;

import com.globusmedical.poc.entity.Hobby;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Repository
public interface HobbyRepository extends JpaRepository<Hobby, Long> {
    List<Hobby> findAllByOrderByNameAsc();
    Optional<Hobby> findByNameIgnoreCase(String name);
    Set<Hobby> findByIdIn(Collection<Long> ids);
}
