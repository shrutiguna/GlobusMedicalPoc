package com.globusmedical.poc.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StateDto {
    private Long id;
    private String stateName;
    private String stateCode;
    private Long countryId;
    private String countryName;
}
