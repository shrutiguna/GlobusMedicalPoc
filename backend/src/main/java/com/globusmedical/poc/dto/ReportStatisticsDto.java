package com.globusmedical.poc.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportStatisticsDto {

    private long totalPatients;
    private long maleCount;
    private long femaleCount;
    private long otherCount;
    private long uniqueStatesCount;
    private long uniqueCountriesCount;
    private double averageAge;
    private Map<String, Long> topStates;
}
