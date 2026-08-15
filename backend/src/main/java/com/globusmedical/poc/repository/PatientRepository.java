package com.globusmedical.poc.repository;

import com.globusmedical.poc.dto.PatientSummaryDto;
import com.globusmedical.poc.entity.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {

    Optional<Patient> findByPatientSequenceNumber(String patientSequenceNumber);

    boolean existsByPatientSequenceNumber(String patientSequenceNumber);

    @EntityGraph(attributePaths = {"address.state", "address.country", "hobbies"})
    Optional<Patient> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"address.state", "address.country", "hobbies"})
    List<Patient> findAllWithDetailsBy();

    @Query("SELECT new com.globusmedical.poc.dto.PatientSummaryDto(" +
            "p.id, p.patientSequenceNumber, p.firstName, p.middleName, p.lastName, " +
            "p.age, p.dateOfBirth, p.gender, a.streetAddress, a.city, s.stateName, c.countryName, p.createdAt) " +
            "FROM Patient p " +
            "LEFT JOIN p.address a " +
            "LEFT JOIN a.state s " +
            "LEFT JOIN a.country c " +
            "WHERE (:search IS NULL OR :search = '' OR " +
            "       LOWER(p.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "       LOWER(p.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "       LOWER(p.patientSequenceNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "       LOWER(a.city) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "AND (:stateId IS NULL OR s.id = :stateId) " +
            "AND (:countryId IS NULL OR c.id = :countryId) " +
            "AND (:gender IS NULL OR :gender = '' OR p.gender = :gender)")
    Page<PatientSummaryDto> searchPatientSummaries(
            @Param("search") String search,
            @Param("stateId") Long stateId,
            @Param("countryId") Long countryId,
            @Param("gender") String gender,
            Pageable pageable);

    List<Patient> findByCreatedBy(String createdBy);

    @Query("SELECT p.patientSequenceNumber FROM Patient p WHERE p.patientSequenceNumber LIKE CONCAT('GM-', :year, '-%') ORDER BY p.id DESC")
    List<String> findSequenceNumbersForYear(@Param("year") int year);

    long countByGender(String gender);

    @Query("SELECT COUNT(DISTINCT a.state.id) FROM Patient p JOIN p.address a WHERE a.state IS NOT NULL")
    long countDistinctStates();

    @Query("SELECT COUNT(DISTINCT a.country.id) FROM Patient p JOIN p.address a WHERE a.country IS NOT NULL")
    long countDistinctCountries();

    @Query("SELECT COALESCE(AVG(p.age), 0) FROM Patient p")
    Double getAverageAge();

    @Query("SELECT s.stateName, COUNT(p) FROM Patient p JOIN p.address a JOIN a.state s GROUP BY s.stateName ORDER BY COUNT(p) DESC")
    List<Object[]> findStateDistribution();
}
