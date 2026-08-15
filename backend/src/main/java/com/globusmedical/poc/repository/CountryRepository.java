package com.globusmedical.poc.repository;

import com.globusmedical.poc.entity.Country;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CountryRepository extends JpaRepository<Country, Long> {
    List<Country> findAllByOrderByCountryNameAsc();
    Optional<Country> findByCountryCode(String countryCode);
}
