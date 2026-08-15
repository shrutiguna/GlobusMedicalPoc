package com.globusmedical.poc.service;

import com.globusmedical.poc.dto.*;
import com.globusmedical.poc.entity.*;
import com.globusmedical.poc.exception.BadRequestException;
import com.globusmedical.poc.exception.ResourceNotFoundException;
import com.globusmedical.poc.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PatientService {

    private final PatientRepository patientRepository;
    private final AddressRepository addressRepository;
    private final CountryRepository countryRepository;
    private final StateRepository stateRepository;
    private final HobbyRepository hobbyRepository;

    @Transactional
    public PatientResponseDto createPatient(PatientRequestDto dto) {
        log.info("Creating new patient registration transaction for [{} {}]", dto.getFirstName(), dto.getLastName());

        // Resolve Address & Geography
        Country country = countryRepository.findById(dto.getAddress().getCountryId())
                .orElseThrow(() -> new ResourceNotFoundException("Country not found with ID: " + dto.getAddress().getCountryId()));

        State state = resolveState(country, dto.getAddress().getStateId(), dto.getAddress().getCustomStateName());

        // Resolve Hobbies & Custom Hobbies
        Set<Hobby> hobbies = resolveHobbies(dto.getHobbyIds(), dto.getCustomHobbies());

        Address address = Address.builder()
                .streetAddress(dto.getAddress().getStreetAddress())
                .city(dto.getAddress().getCity())
                .state(state)
                .country(country)
                .zipCode(dto.getAddress().getZipCode())
                .build();

        Address savedAddress = addressRepository.save(address);

        // Generate unique dynamic sequence number
        String sequenceNumber = generatePatientSequenceNumber();

        Patient patient = Patient.builder()
                .patientSequenceNumber(sequenceNumber)
                .firstName(dto.getFirstName())
                .middleName(dto.getMiddleName())
                .lastName(dto.getLastName())
                .age(dto.getAge())
                .dateOfBirth(dto.getDateOfBirth())
                .gender(dto.getGender())
                .address(savedAddress)
                .hobbies(hobbies)
                .createdBy(getCurrentUsername())
                .build();

        Patient savedPatient = patientRepository.save(patient);
        log.info("Patient transaction created successfully with Sequence ID: [{}]", savedPatient.getPatientSequenceNumber());

        return mapToPatientResponseDto(savedPatient);
    }

    @Transactional(readOnly = true)
    public PaginatedResponse<PatientSummaryDto> getPatients(
            String search,
            Long stateId,
            Long countryId,
            String gender,
            Pageable pageable) {

        log.debug("Querying patient reports (User: {}) with search: [{}]", getCurrentUsername(), search);
        Page<PatientSummaryDto> patientPage = patientRepository.searchPatientSummaries(search, stateId, countryId, gender, pageable);
        return PaginatedResponse.from(patientPage);
    }

    @Transactional(readOnly = true)
    public PatientResponseDto getPatientById(Long id) {
        log.info("Fetching complete patient profile details for ID: [{}]", id);

        Patient patient = patientRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient transaction record not found with ID: " + id));

        return mapToPatientResponseDto(patient);
    }

    @Transactional
    public PatientResponseDto updatePatient(Long id, PatientRequestDto dto) {
        log.info("Updating patient transaction for ID: [{}]", id);

        Patient existing = patientRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient record not found with ID: " + id));

        Country country = countryRepository.findById(dto.getAddress().getCountryId())
                .orElseThrow(() -> new ResourceNotFoundException("Country not found with ID: " + dto.getAddress().getCountryId()));

        State state = resolveState(country, dto.getAddress().getStateId(), dto.getAddress().getCustomStateName());

        Set<Hobby> hobbies = resolveHobbies(dto.getHobbyIds(), dto.getCustomHobbies());

        // Update Address
        Address address = existing.getAddress();
        if (address == null) {
            address = new Address();
        }
        address.setStreetAddress(dto.getAddress().getStreetAddress());
        address.setCity(dto.getAddress().getCity());
        address.setState(state);
        address.setCountry(country);
        address.setZipCode(dto.getAddress().getZipCode());
        addressRepository.save(address);

        // Update Patient fields
        existing.setFirstName(dto.getFirstName());
        existing.setMiddleName(dto.getMiddleName());
        existing.setLastName(dto.getLastName());
        existing.setAge(dto.getAge());
        existing.setDateOfBirth(dto.getDateOfBirth());
        existing.setGender(dto.getGender());
        existing.setAddress(address);
        existing.setHobbies(hobbies);
        existing.setUpdatedBy(getCurrentUsername());

        Patient updatedPatient = patientRepository.save(existing);
        log.info("Patient [{}] updated successfully", updatedPatient.getPatientSequenceNumber());

        return mapToPatientResponseDto(updatedPatient);
    }

    @Transactional
    public void deletePatient(Long id) {
        log.warn("Administrator requested permanent deletion of patient ID: [{}]", id);
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + id));

        patientRepository.delete(patient);
        log.info("Patient [{}] deleted permanently", patient.getPatientSequenceNumber());
    }

    public synchronized String generatePatientSequenceNumber() {
        int currentYear = Year.now().getValue();
        List<String> yearSeqs = patientRepository.findSequenceNumbersForYear(currentYear);

        int maxSeq = 0;
        for (String seq : yearSeqs) {
            try {
                String[] parts = seq.split("-");
                if (parts.length == 3) {
                    int num = Integer.parseInt(parts[2]);
                    if (num > maxSeq) {
                        maxSeq = num;
                    }
                }
            } catch (NumberFormatException ignored) {
            }
        }
        return String.format("GM-%d-%04d", currentYear, maxSeq + 1);
    }

    private State resolveState(Country country, Long stateId, String customStateName) {
        if (stateId != null && stateId > 0) {
            State state = stateRepository.findById(stateId)
                    .orElseThrow(() -> new ResourceNotFoundException("State not found with ID: " + stateId));
            if (state.getCountry() == null || !state.getCountry().getId().equals(country.getId())) {
                throw new BadRequestException("Selected state does not belong to the selected country");
            }
            return state;
        } else if (customStateName != null && !customStateName.isBlank()) {
            String trimmed = customStateName.trim();
            return stateRepository.findByCountryIdOrderByStateNameAsc(country.getId()).stream()
                    .filter(s -> s.getStateName().equalsIgnoreCase(trimmed))
                    .findFirst()
                    .orElseGet(() -> {
                        String code = trimmed.length() >= 2 ? trimmed.substring(0, 2).toUpperCase() : trimmed.toUpperCase();
                        return stateRepository.save(State.builder().stateName(trimmed).stateCode(code).country(country).build());
                    });
        } else {
            throw new BadRequestException("Please select or enter a valid state/province.");
        }
    }

    private Set<Hobby> resolveHobbies(Collection<Long> hobbyIds, List<String> customHobbies) {
        Set<Hobby> result = new HashSet<>();
        if (hobbyIds != null && !hobbyIds.isEmpty()) {
            result.addAll(hobbyRepository.findByIdIn(hobbyIds));
        }
        if (customHobbies != null && !customHobbies.isEmpty()) {
            for (String hName : customHobbies) {
                if (hName != null && !hName.isBlank()) {
                    String trimmed = hName.trim();
                    Hobby hobby = hobbyRepository.findByNameIgnoreCase(trimmed)
                            .orElseGet(() -> hobbyRepository.save(Hobby.builder().name(trimmed).build()));
                    result.add(hobby);
                }
            }
        }
        return result;
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (auth != null && auth.isAuthenticated()) ? auth.getName() : "anonymousUser";
    }

    private boolean isCurrentUserAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    public PatientResponseDto mapToPatientResponseDto(Patient patient) {
        String fullName = (patient.getMiddleName() != null && !patient.getMiddleName().isBlank())
                ? patient.getFirstName() + " " + patient.getMiddleName() + " " + patient.getLastName()
                : patient.getFirstName() + " " + patient.getLastName();

        AddressDto addressDto = null;
        if (patient.getAddress() != null) {
            Address a = patient.getAddress();
            addressDto = AddressDto.builder()
                    .id(a.getId())
                    .streetAddress(a.getStreetAddress())
                    .city(a.getCity())
                    .zipCode(a.getZipCode())
                    .stateId(a.getState() != null ? a.getState().getId() : null)
                    .stateName(a.getState() != null ? a.getState().getStateName() : null)
                    .stateCode(a.getState() != null ? a.getState().getStateCode() : null)
                    .countryId(a.getCountry() != null ? a.getCountry().getId() : null)
                    .countryName(a.getCountry() != null ? a.getCountry().getCountryName() : null)
                    .countryCode(a.getCountry() != null ? a.getCountry().getCountryCode() : null)
                    .build();
        }

        List<HobbyDto> hobbyDtos = patient.getHobbies().stream()
                .map(h -> HobbyDto.builder().id(h.getId()).name(h.getName()).build())
                .collect(Collectors.toList());

        return PatientResponseDto.builder()
                .id(patient.getId())
                .patientSequenceNumber(patient.getPatientSequenceNumber())
                .firstName(patient.getFirstName())
                .middleName(patient.getMiddleName())
                .lastName(patient.getLastName())
                .fullName(fullName)
                .age(patient.getAge())
                .dateOfBirth(patient.getDateOfBirth())
                .gender(patient.getGender())
                .address(addressDto)
                .hobbies(hobbyDtos)
                .createdAt(patient.getCreatedAt())
                .updatedAt(patient.getUpdatedAt())
                .createdBy(patient.getCreatedBy())
                .updatedBy(patient.getUpdatedBy())
                .build();
    }
}
