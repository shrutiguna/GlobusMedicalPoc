package com.globusmedical.poc.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientRequestDto {

    @NotBlank(message = "First name is required")
    @Size(min = 1, max = 60, message = "First name must be between 1 and 60 characters")
    private String firstName;

    @Size(max = 60, message = "Middle name must not exceed 60 characters")
    private String middleName;

    @NotBlank(message = "Last name is required")
    @Size(min = 1, max = 60, message = "Last name must be between 1 and 60 characters")
    private String lastName;

    @NotNull(message = "Age is required")
    @Min(value = 0, message = "Age cannot be negative")
    @Max(value = 150, message = "Age must be less than or equal to 150")
    private Integer age;

    @NotNull(message = "Date of birth is required")
    @PastOrPresent(message = "Date of birth cannot be in the future")
    private LocalDate dateOfBirth;

    @NotBlank(message = "Gender is required")
    private String gender;

    @NotNull(message = "Address details are required")
    @Valid
    private AddressDto address;

    @Builder.Default
    private Set<Long> hobbyIds = new HashSet<>();

    private List<String> customHobbies;
}
