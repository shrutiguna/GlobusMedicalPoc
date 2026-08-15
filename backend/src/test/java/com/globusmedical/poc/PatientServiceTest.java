package com.globusmedical.poc;

import com.globusmedical.poc.dto.*;
import com.globusmedical.poc.entity.*;
import com.globusmedical.poc.exception.ResourceNotFoundException;
import com.globusmedical.poc.repository.*;
import com.globusmedical.poc.service.PatientService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class PatientServiceTest {

    @Mock
    private PatientRepository patientRepository;
    @Mock
    private AddressRepository addressRepository;
    @Mock
    private StateRepository stateRepository;
    @Mock
    private CountryRepository countryRepository;
    @Mock
    private HobbyRepository hobbyRepository;

    @InjectMocks
    private PatientService patientService;

    private Country testCountry;
    private State testState;
    private Hobby testHobby;
    private Patient testPatient;

    @BeforeEach
    void setUp() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                "admin", null, List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
        SecurityContextHolder.getContext().setAuthentication(auth);

        testCountry = Country.builder().id(1L).countryName("United States").countryCode("US").build();
        testState = State.builder().id(1L).stateName("Pennsylvania").stateCode("PA").country(testCountry).build();
        testHobby = Hobby.builder().id(1L).name("Spinal Research").build();

        Address testAddress = Address.builder()
                .id(1L)
                .streetAddress("2560 General Armistead Ave")
                .city("Audubon")
                .state(testState)
                .country(testCountry)
                .zipCode("19403")
                .build();

        testPatient = Patient.builder()
                .id(1L)
                .patientSequenceNumber("GM-2026-0001")
                .firstName("John")
                .middleName("Robert")
                .lastName("Doe")
                .age(40)
                .dateOfBirth(LocalDate.of(1986, 5, 15))
                .gender("MALE")
                .address(testAddress)
                .hobbies(Set.of(testHobby))
                .createdAt(LocalDateTime.now())
                .createdBy("admin")
                .build();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("Create Patient: Generates sequence number, links address/hobbies and returns DTO")
    void testCreatePatient_Success() {
        AddressDto addressDto = AddressDto.builder()
                .streetAddress("2560 General Armistead Ave")
                .city("Audubon")
                .stateId(1L)
                .countryId(1L)
                .zipCode("19403")
                .build();

        PatientRequestDto requestDto = PatientRequestDto.builder()
                .firstName("John")
                .middleName("Robert")
                .lastName("Doe")
                .age(40)
                .dateOfBirth(LocalDate.of(1986, 5, 15))
                .gender("MALE")
                .address(addressDto)
                .hobbyIds(Set.of(1L))
                .build();

        when(countryRepository.findById(1L)).thenReturn(Optional.of(testCountry));
        when(stateRepository.findById(1L)).thenReturn(Optional.of(testState));
        when(hobbyRepository.findByIdIn(anyCollection())).thenReturn(Set.of(testHobby));
        when(addressRepository.save(any(Address.class))).thenAnswer(inv -> inv.getArgument(0));
        when(patientRepository.findSequenceNumbersForYear(anyInt())).thenReturn(List.of("GM-2026-0005"));
        when(patientRepository.save(any(Patient.class))).thenAnswer(invocation -> {
            Patient p = invocation.getArgument(0);
            p.setId(10L);
            p.setCreatedAt(LocalDateTime.now());
            return p;
        });

        PatientResponseDto result = patientService.createPatient(requestDto);

        assertNotNull(result);
        assertEquals("GM-" + Year.now().getValue() + "-0006", result.getPatientSequenceNumber());
        assertEquals("John", result.getFirstName());
        assertEquals("Doe", result.getLastName());
        assertEquals("John Robert Doe", result.getFullName());
        assertEquals(40, result.getAge());
        assertEquals("Audubon", result.getAddress().getCity());
        assertEquals("Pennsylvania", result.getAddress().getStateName());
        assertEquals(1, result.getHobbies().size());
        assertEquals("Spinal Research", result.getHobbies().get(0).getName());
    }

    @Test
    @DisplayName("Get Patient By ID: Returns mapped DTO when patient exists")
    void testGetPatientById_Found() {
        when(patientRepository.findWithDetailsById(1L)).thenReturn(Optional.of(testPatient));

        PatientResponseDto result = patientService.getPatientById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("GM-2026-0001", result.getPatientSequenceNumber());
        assertEquals("John Robert Doe", result.getFullName());
    }

    @Test
    @DisplayName("Get Patient By ID: Throws ResourceNotFoundException when patient does not exist")
    void testGetPatientById_NotFound() {
        when(patientRepository.findWithDetailsById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> patientService.getPatientById(999L));
    }

    @Test
    @DisplayName("Search Patients: Returns paginated response of PatientSummaryDto")
    void testSearchPatients() {
        PatientSummaryDto summaryDto = new PatientSummaryDto(
                1L, "GM-2026-0001", "John", "Robert", "Doe", 40,
                LocalDate.of(1986, 5, 15), "MALE", "2560 General Armistead Ave",
                "Audubon", "Pennsylvania", "United States", LocalDateTime.now()
        );

        Pageable pageable = PageRequest.of(0, 10);
        Page<PatientSummaryDto> page = new PageImpl<>(List.of(summaryDto), pageable, 1);

        when(patientRepository.searchPatientSummaries(isNull(), isNull(), isNull(), isNull(), eq(pageable)))
                .thenReturn(page);

        PaginatedResponse<PatientSummaryDto> response = patientService.getPatients(null, null, null, null, pageable);

        assertNotNull(response);
        assertEquals(1, response.getContent().size());
        assertEquals("John Robert Doe", response.getContent().get(0).getFullName());
        assertEquals(1, response.getTotalElements());
    }

    @Test
    @DisplayName("Create Patient: Throws BadRequestException when selected state does not belong to selected country")
    void testCreatePatient_ThrowsBadRequest_WhenStateDoesNotBelongToCountry() {
        Country canada = Country.builder().id(2L).countryName("Canada").countryCode("CA").build();
        State ontario = State.builder().id(50L).stateName("Ontario").stateCode("ON").country(canada).build();

        AddressDto addressDto = AddressDto.builder()
                .streetAddress("123 Main St")
                .city("Toronto")
                .stateId(50L)
                .countryId(1L) // US selected, but state is Ontario (Canada)
                .zipCode("19403")
                .build();

        PatientRequestDto requestDto = PatientRequestDto.builder()
                .firstName("Jane")
                .lastName("Smith")
                .age(30)
                .dateOfBirth(LocalDate.of(1996, 1, 1))
                .gender("FEMALE")
                .address(addressDto)
                .build();

        when(countryRepository.findById(1L)).thenReturn(Optional.of(testCountry));
        when(stateRepository.findById(50L)).thenReturn(Optional.of(ontario));

        com.globusmedical.poc.exception.BadRequestException ex = assertThrows(
                com.globusmedical.poc.exception.BadRequestException.class,
                () -> patientService.createPatient(requestDto)
        );

        assertEquals("Selected state does not belong to the selected country", ex.getMessage());
    }
}
