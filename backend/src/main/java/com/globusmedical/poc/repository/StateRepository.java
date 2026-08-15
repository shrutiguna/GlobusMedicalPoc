package com.globusmedical.poc.repository;

import com.globusmedical.poc.entity.State;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StateRepository extends JpaRepository<State, Long> {
    List<State> findByCountryIdOrderByStateNameAsc(Long countryId);
    List<State> findAllByOrderByStateNameAsc();
    Optional<State> findByCountryIdAndStateCode(Long countryId, String stateCode);
}
