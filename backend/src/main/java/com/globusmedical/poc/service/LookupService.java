package com.globusmedical.poc.service;

import com.globusmedical.poc.dto.CountryDto;
import com.globusmedical.poc.dto.HobbyDto;
import com.globusmedical.poc.dto.StateDto;
import com.globusmedical.poc.entity.Country;
import com.globusmedical.poc.entity.Hobby;
import com.globusmedical.poc.entity.State;
import com.globusmedical.poc.repository.CountryRepository;
import com.globusmedical.poc.repository.HobbyRepository;
import com.globusmedical.poc.repository.StateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class LookupService {

    private final CountryRepository countryRepository;
    private final StateRepository stateRepository;
    private final HobbyRepository hobbyRepository;

    @Transactional(readOnly = true)
    public List<CountryDto> getAllCountries() {
        return countryRepository.findAllByOrderByCountryNameAsc().stream()
                .map(this::mapToCountryDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StateDto> getStatesByCountry(Long countryId) {
        List<State> states;
        if (countryId != null) {
            states = stateRepository.findByCountryIdOrderByStateNameAsc(countryId);
        } else {
            states = stateRepository.findAllByOrderByStateNameAsc();
        }
        return states.stream()
                .map(this::mapToStateDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<HobbyDto> getAllHobbies() {
        return hobbyRepository.findAllByOrderByNameAsc().stream()
                .map(this::mapToHobbyDto)
                .collect(Collectors.toList());
    }

    private CountryDto mapToCountryDto(Country country) {
        return CountryDto.builder()
                .id(country.getId())
                .countryName(country.getCountryName())
                .countryCode(country.getCountryCode())
                .build();
    }

    private StateDto mapToStateDto(State state) {
        return StateDto.builder()
                .id(state.getId())
                .stateName(state.getStateName())
                .stateCode(state.getStateCode())
                .countryId(state.getCountry() != null ? state.getCountry().getId() : null)
                .countryName(state.getCountry() != null ? state.getCountry().getCountryName() : null)
                .build();
    }

    private HobbyDto mapToHobbyDto(Hobby hobby) {
        return HobbyDto.builder()
                .id(hobby.getId())
                .name(hobby.getName())
                .build();
    }
}
