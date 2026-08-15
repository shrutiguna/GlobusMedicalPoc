package com.globusmedical.poc.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientResponseDto {

    private Long id;
    private String patientSequenceNumber;
    private String firstName;
    private String middleName;
    private String lastName;
    private String fullName;
    private Integer age;
    private LocalDate dateOfBirth;
    private String gender;
    private AddressDto address;
    @Builder.Default
    private List<HobbyDto> hobbies = new ArrayList<>();
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String updatedBy;
}
