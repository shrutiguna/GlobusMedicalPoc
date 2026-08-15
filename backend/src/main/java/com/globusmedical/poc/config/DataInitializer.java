package com.globusmedical.poc.config;

import com.globusmedical.poc.entity.*;
import com.globusmedical.poc.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CountryRepository countryRepository;
    private final StateRepository stateRepository;
    private final HobbyRepository hobbyRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        log.info("Starting Globus Medical POC Data Seeding...");

        seedUsers();
        seedCountriesAndStates();
        seedHobbies();
        seedSamplePatients();

        log.info("Globus Medical POC Data Initialization Completed Successfully!");
    }

    private void seedUsers() {
        // Remove legacy 'sarah' persona account if present
        userRepository.findByUsername("sarah").ifPresent(u -> {
            log.info("Removing legacy 'sarah' persona account from database...");
            userRepository.delete(u);
        });

        if (userRepository.findByUsername("admin").isEmpty()) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("Globus@2026"))
                    .fullName("Globus Medical Administrator")
                    .role("ROLE_ADMIN")
                    .enabled(true)
                    .createdAt(LocalDateTime.of(2026, 8, 1, 9, 0))
                    .build();
            userRepository.save(admin);
            log.info("Seeded administrator: [admin / Globus@2026 (ROLE_ADMIN)]");
        } else {
            userRepository.findByUsername("admin").ifPresent(u -> {
                u.setFullName("Globus Medical Administrator");
                u.setPassword(passwordEncoder.encode("Globus@2026"));
                userRepository.save(u);
            });
        }

        if (userRepository.findByUsername("user").isEmpty()) {
            User user = User.builder()
                    .username("user")
                    .password(passwordEncoder.encode("Globus@2026"))
                    .fullName("Globus System Operator")
                    .role("ROLE_USER")
                    .enabled(true)
                    .createdAt(LocalDateTime.of(2026, 8, 1, 9, 0))
                    .build();
            userRepository.save(user);
            log.info("Seeded standard operator: [user / Globus@2026 (ROLE_USER)]");
        } else {
            userRepository.findByUsername("user").ifPresent(u -> {
                u.setFullName("Globus System Operator");
                u.setPassword(passwordEncoder.encode("Globus@2026"));
                userRepository.save(u);
            });
        }

        log.info("Users initialized: [admin / Globus@2026 (ROLE_ADMIN)] and [user / Globus@2026 (ROLE_USER)]");
    }

    private void seedCountriesAndStates() {
        if (countryRepository.count() < 5) {
            log.info("Refreshing Master Countries and Complete States/Provinces...");
            stateRepository.deleteAll();
            countryRepository.deleteAll();

            // 1. United States (US)
            Country us = countryRepository.save(Country.builder().countryName("United States").countryCode("US").build());
            List<String[]> usStates = List.of(
                    new String[]{"Alabama", "AL"}, new String[]{"Alaska", "AK"}, new String[]{"Arizona", "AZ"},
                    new String[]{"Arkansas", "AR"}, new String[]{"California", "CA"}, new String[]{"Colorado", "CO"},
                    new String[]{"Connecticut", "CT"}, new String[]{"Delaware", "DE"}, new String[]{"Florida", "FL"},
                    new String[]{"Georgia", "GA"}, new String[]{"Hawaii", "HI"}, new String[]{"Idaho", "ID"},
                    new String[]{"Illinois", "IL"}, new String[]{"Indiana", "IN"}, new String[]{"Iowa", "IA"},
                    new String[]{"Kansas", "KS"}, new String[]{"Kentucky", "KY"}, new String[]{"Louisiana", "LA"},
                    new String[]{"Maine", "ME"}, new String[]{"Maryland", "MD"}, new String[]{"Massachusetts", "MA"},
                    new String[]{"Michigan", "MI"}, new String[]{"Minnesota", "MN"}, new String[]{"Mississippi", "MS"},
                    new String[]{"Missouri", "MO"}, new String[]{"Montana", "MT"}, new String[]{"Nebraska", "NE"},
                    new String[]{"Nevada", "NV"}, new String[]{"New Hampshire", "NH"}, new String[]{"New Jersey", "NJ"},
                    new String[]{"New Mexico", "NM"}, new String[]{"New York", "NY"}, new String[]{"North Carolina", "NC"},
                    new String[]{"North Dakota", "ND"}, new String[]{"Ohio", "OH"}, new String[]{"Oklahoma", "OK"},
                    new String[]{"Oregon", "OR"}, new String[]{"Pennsylvania", "PA"}, new String[]{"Rhode Island", "RI"},
                    new String[]{"South Carolina", "SC"}, new String[]{"South Dakota", "SD"}, new String[]{"Tennessee", "TN"},
                    new String[]{"Texas", "TX"}, new String[]{"Utah", "UT"}, new String[]{"Vermont", "VT"},
                    new String[]{"Virginia", "VA"}, new String[]{"Washington", "WA"}, new String[]{"West Virginia", "WV"},
                    new String[]{"Wisconsin", "WI"}, new String[]{"Wyoming", "WY"}
            );
            for (String[] s : usStates) {
                stateRepository.save(State.builder().stateName(s[0]).stateCode(s[1]).country(us).build());
            }

            // 2. India (IN) - All 28 States + Union Territories
            Country in = countryRepository.save(Country.builder().countryName("India").countryCode("IN").build());
            List<String[]> inStates = List.of(
                    new String[]{"Andhra Pradesh", "AP"}, new String[]{"Arunachal Pradesh", "AR"}, new String[]{"Assam", "AS"},
                    new String[]{"Bihar", "BR"}, new String[]{"Chhattisgarh", "CG"}, new String[]{"Goa", "GA"},
                    new String[]{"Gujarat", "GJ"}, new String[]{"Haryana", "HR"}, new String[]{"Himachal Pradesh", "HP"},
                    new String[]{"Jharkhand", "JH"}, new String[]{"Karnataka", "KA"}, new String[]{"Kerala", "KL"},
                    new String[]{"Madhya Pradesh", "MP"}, new String[]{"Maharashtra", "MH"}, new String[]{"Manipur", "MN"},
                    new String[]{"Meghalaya", "ML"}, new String[]{"Mizoram", "MZ"}, new String[]{"Nagaland", "NL"},
                    new String[]{"Odisha", "OR"}, new String[]{"Punjab", "PB"}, new String[]{"Rajasthan", "RJ"},
                    new String[]{"Sikkim", "SK"}, new String[]{"Tamil Nadu", "TN"}, new String[]{"Telangana", "TG"},
                    new String[]{"Tripura", "TR"}, new String[]{"Uttar Pradesh", "UP"}, new String[]{"Uttarakhand", "UK"},
                    new String[]{"West Bengal", "WB"}, new String[]{"Delhi", "DL"}, new String[]{"Jammu and Kashmir", "JK"},
                    new String[]{"Ladakh", "LA"}, new String[]{"Chandigarh", "CH"}, new String[]{"Puducherry", "PY"}
            );
            for (String[] s : inStates) {
                stateRepository.save(State.builder().stateName(s[0]).stateCode(s[1]).country(in).build());
            }

            // 3. Canada (CA) - All 10 Provinces & 3 Territories
            Country ca = countryRepository.save(Country.builder().countryName("Canada").countryCode("CA").build());
            List<String[]> caProvinces = List.of(
                    new String[]{"Alberta", "AB"}, new String[]{"British Columbia", "BC"}, new String[]{"Manitoba", "MB"},
                    new String[]{"New Brunswick", "NB"}, new String[]{"Newfoundland and Labrador", "NL"},
                    new String[]{"Nova Scotia", "NS"}, new String[]{"Ontario", "ON"}, new String[]{"Prince Edward Island", "PE"},
                    new String[]{"Quebec", "QC"}, new String[]{"Saskatchewan", "SK"}, new String[]{"Northwest Territories", "NT"},
                    new String[]{"Nunavut", "NU"}, new String[]{"Yukon", "YT"}
            );
            for (String[] s : caProvinces) {
                stateRepository.save(State.builder().stateName(s[0]).stateCode(s[1]).country(ca).build());
            }

            // 4. United Kingdom (GB)
            Country gb = countryRepository.save(Country.builder().countryName("United Kingdom").countryCode("GB").build());
            List<String[]> gbRegions = List.of(
                    new String[]{"England", "ENG"}, new String[]{"Scotland", "SCT"},
                    new String[]{"Wales", "WLS"}, new String[]{"Northern Ireland", "NIR"}
            );
            for (String[] s : gbRegions) {
                stateRepository.save(State.builder().stateName(s[0]).stateCode(s[1]).country(gb).build());
            }

            // 5. Germany (DE)
            Country de = countryRepository.save(Country.builder().countryName("Germany").countryCode("DE").build());
            List<String[]> deStates = List.of(
                    new String[]{"Bavaria", "BY"}, new String[]{"Baden-Württemberg", "BW"}, new String[]{"Berlin", "BE"},
                    new String[]{"Brandenburg", "BB"}, new String[]{"Bremen", "HB"}, new String[]{"Hamburg", "HH"},
                    new String[]{"Hesse", "HE"}, new String[]{"Lower Saxony", "NI"}, new String[]{"Mecklenburg-Vorpommern", "MV"},
                    new String[]{"North Rhine-Westphalia", "NW"}, new String[]{"Rhineland-Palatinate", "RP"},
                    new String[]{"Saarland", "SL"}, new String[]{"Saxony", "SN"}, new String[]{"Saxony-Anhalt", "ST"},
                    new String[]{"Schleswig-Holstein", "SH"}, new String[]{"Thuringia", "TH"}
            );
            for (String[] s : deStates) {
                stateRepository.save(State.builder().stateName(s[0]).stateCode(s[1]).country(de).build());
            }
        }
    }

    private void seedHobbies() {
        if (hobbyRepository.count() == 0) {
            log.info("Seeding Master Hobbies...");
            List<String> hobbies = List.of(
                    "Spinal Research",
                    "Biomechanics",
                    "Swimming",
                    "Fitness & Gym",
                    "Reading",
                    "Traveling",
                    "Photography",
                    "Golf",
                    "Cycling",
                    "Gardening",
                    "Music",
                    "Tennis"
            );

            for (String h : hobbies) {
                hobbyRepository.save(Hobby.builder().name(h).build());
            }
        }
    }

    private void seedSamplePatients() {
        int year = Year.now().getValue();

        if (patientRepository.count() == 0) {
            log.info("Seeding realistic sample patient transaction records...");

            Country us = countryRepository.findByCountryCode("US").orElse(null);
            if (us == null) return;

            State pa = stateRepository.findByCountryIdAndStateCode(us.getId(), "PA").orElse(null);
            State ny = stateRepository.findByCountryIdAndStateCode(us.getId(), "NY").orElse(null);
            State ca = stateRepository.findByCountryIdAndStateCode(us.getId(), "CA").orElse(null);
            State tx = stateRepository.findByCountryIdAndStateCode(us.getId(), "TX").orElse(null);
            State fl = stateRepository.findByCountryIdAndStateCode(us.getId(), "FL").orElse(null);

            List<Hobby> allHobbies = hobbyRepository.findAll();
            Map<String, Hobby> hobbyMap = new HashMap<>();
            for (Hobby h : allHobbies) {
                hobbyMap.put(h.getName(), h);
            }

            // Sample Patient 1 (Audubon, PA - Sarah Jenkins, registered Aug 12, 2026)
            createSamplePatient(
                    String.format("GM-%d-0001", year),
                    "Sarah", "Elizabeth", "Jenkins",
                    42, LocalDate.of(1984, 5, 14), "FEMALE",
                    "2560 General Armistead Ave", "Audubon", pa, us, "19403",
                    Set.of(getHobby(hobbyMap, "Spinal Research"), getHobby(hobbyMap, "Swimming")),
                    "user",
                    LocalDateTime.of(2026, 8, 12, 9, 30)
            );

            // Sample Patient 2 (Philadelphia, PA - registered Aug 12, 2026)
            createSamplePatient(
                    String.format("GM-%d-0002", year),
                    "David", "Michael", "Chen",
                    35, LocalDate.of(1991, 8, 22), "MALE",
                    "1800 John F Kennedy Blvd", "Philadelphia", pa, us, "19103",
                    Set.of(getHobby(hobbyMap, "Biomechanics"), getHobby(hobbyMap, "Cycling"), getHobby(hobbyMap, "Reading")),
                    "admin",
                    LocalDateTime.of(2026, 8, 12, 14, 15)
            );

            // Sample Patient 3 (New York, NY - registered Aug 13, 2026)
            createSamplePatient(
                    String.format("GM-%d-0003", year),
                    "Elena", "Marie", "Rostova",
                    29, LocalDate.of(1997, 2, 10), "FEMALE",
                    "350 5th Avenue, Suite 410", "New York", ny, us, "10118",
                    Set.of(getHobby(hobbyMap, "Fitness & Gym"), getHobby(hobbyMap, "Photography")),
                    "admin",
                    LocalDateTime.of(2026, 8, 13, 10, 0)
            );

            // Sample Patient 4 (San Francisco, CA - registered Aug 13, 2026)
            createSamplePatient(
                    String.format("GM-%d-0004", year),
                    "Marcus", "Anthony", "Vance",
                    58, LocalDate.of(1968, 11, 30), "MALE",
                    "450 Sutter Street", "San Francisco", ca, us, "94108",
                    Set.of(getHobby(hobbyMap, "Golf"), getHobby(hobbyMap, "Traveling")),
                    "admin",
                    LocalDateTime.of(2026, 8, 13, 16, 45)
            );

            // Sample Patient 5 (Austin, TX - registered Aug 14, 2026)
            createSamplePatient(
                    String.format("GM-%d-0005", year),
                    "Avery", "Jordan", "Taylor",
                    26, LocalDate.of(2000, 7, 18), "OTHER",
                    "1200 S Congress Ave", "Austin", tx, us, "78704",
                    Set.of(getHobby(hobbyMap, "Music"), getHobby(hobbyMap, "Tennis")),
                    "admin",
                    LocalDateTime.of(2026, 8, 14, 11, 20)
            );

            // Sample Patient 6 (Miami, FL - registered Aug 15, 2026)
            createSamplePatient(
                    String.format("GM-%d-0006", year),
                    "Carlos", "Eduardo", "Ramirez",
                    49, LocalDate.of(1977, 9, 5), "MALE",
                    "1100 Biscayne Blvd", "Miami", fl, us, "33132",
                    Set.of(getHobby(hobbyMap, "Swimming"), getHobby(hobbyMap, "Gardening")),
                    "admin",
                    LocalDateTime.of(2026, 8, 15, 8, 10)
            );

            log.info("Successfully seeded 6 realistic sample patient transaction records!");
        } else {
            patientRepository.findByPatientSequenceNumber(String.format("GM-%d-0001", year)).ifPresent(p -> {
                p.setCreatedBy("user");
                p.setCreatedAt(LocalDateTime.of(2026, 8, 12, 9, 30));
                patientRepository.save(p);
            });
            patientRepository.findByPatientSequenceNumber(String.format("GM-%d-0002", year)).ifPresent(p -> {
                p.setCreatedAt(LocalDateTime.of(2026, 8, 12, 14, 15));
                patientRepository.save(p);
            });
            patientRepository.findByPatientSequenceNumber(String.format("GM-%d-0003", year)).ifPresent(p -> {
                p.setCreatedAt(LocalDateTime.of(2026, 8, 13, 10, 0));
                patientRepository.save(p);
            });
            patientRepository.findByPatientSequenceNumber(String.format("GM-%d-0004", year)).ifPresent(p -> {
                p.setCreatedAt(LocalDateTime.of(2026, 8, 13, 16, 45));
                patientRepository.save(p);
            });
            patientRepository.findByPatientSequenceNumber(String.format("GM-%d-0005", year)).ifPresent(p -> {
                p.setCreatedAt(LocalDateTime.of(2026, 8, 14, 11, 20));
                patientRepository.save(p);
            });
            patientRepository.findByPatientSequenceNumber(String.format("GM-%d-0006", year)).ifPresent(p -> {
                p.setCreatedAt(LocalDateTime.of(2026, 8, 15, 8, 10));
                patientRepository.save(p);
            });
        }
    }

    private void createSamplePatient(String sequenceNumber, String firstName, String middleName, String lastName,
                                     int age, LocalDate dob, String gender, String street, String city,
                                     State state, Country country, String zip, Set<Hobby> hobbies,
                                     String createdBy, LocalDateTime createdAt) {
        Address address = Address.builder()
                .streetAddress(street)
                .city(city)
                .state(state)
                .country(country)
                .zipCode(zip)
                .build();

        Set<Hobby> validHobbies = new HashSet<>();
        for (Hobby h : hobbies) {
            if (h != null) validHobbies.add(h);
        }

        Patient patient = Patient.builder()
                .patientSequenceNumber(sequenceNumber)
                .firstName(firstName)
                .middleName(middleName)
                .lastName(lastName)
                .age(age)
                .dateOfBirth(dob)
                .gender(gender)
                .address(address)
                .hobbies(validHobbies)
                .createdBy(createdBy)
                .createdAt(createdAt)
                .build();

        patientRepository.save(patient);
    }

    private Hobby getHobby(Map<String, Hobby> map, String name) {
        return map.getOrDefault(name, null);
    }
}
