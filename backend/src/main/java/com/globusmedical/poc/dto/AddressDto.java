package com.globusmedical.poc.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressDto {

    private Long id;

    @NotBlank(message = "Street address is required")
    private String streetAddress;

    @NotBlank(message = "City is required")
    private String city;

    private Long stateId;

    private String customStateName;

    private String stateName;
    private String stateCode;

    @NotNull(message = "Country is required")
    private Long countryId;

    private String countryName;
    private String countryCode;

    @NotBlank(message = "Zip/Postal code is required")
    private String zipCode;
}
