package com.globusmedical.poc.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientSummaryDto {

    private Long id;
    private String patientSequenceNumber;
    private String firstName;
    private String middleName;
    private String lastName;
    private String fullName;
    private Integer age;
    private LocalDate dateOfBirth;
    private String gender;
    private String streetAddress;
    private String city;
    private String stateName;
    private String countryName;
    private String hobbiesSummary; // e.g. "Reading, Swimming"
    private LocalDateTime createdAt;

    // JPQL Constructor without hobbiesSummary (hobbies will be populated or aggregated)
    public PatientSummaryDto(Long id, String patientSequenceNumber, String firstName, String middleName,
                             String lastName, Integer age, LocalDate dateOfBirth, String gender,
                             String streetAddress, String city, String stateName, String countryName,
                             LocalDateTime createdAt) {
        this.id = id;
        this.patientSequenceNumber = patientSequenceNumber;
        this.firstName = firstName;
        this.middleName = middleName;
        this.lastName = lastName;
        this.fullName = (middleName != null && !middleName.isBlank())
                ? firstName + " " + middleName + " " + lastName
                : firstName + " " + lastName;
        this.age = age;
        this.dateOfBirth = dateOfBirth;
        this.gender = gender;
        this.streetAddress = streetAddress;
        this.city = city;
        this.stateName = stateName;
        this.countryName = countryName;
        this.createdAt = createdAt;
    }
}
