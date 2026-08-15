package com.globusmedical.poc.service;

import com.globusmedical.poc.dto.ReportStatisticsDto;
import com.globusmedical.poc.entity.Hobby;
import com.globusmedical.poc.entity.Patient;
import com.globusmedical.poc.repository.PatientRepository;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.PrintWriter;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReportService {

    private final PatientRepository patientRepository;

    @Transactional(readOnly = true)
    public ReportStatisticsDto getStatistics() {
        long totalPatients = patientRepository.count();
        long maleCount = patientRepository.countByGender("MALE");
        long femaleCount = patientRepository.countByGender("FEMALE");
        long otherCount = totalPatients - (maleCount + femaleCount);

        long uniqueStates = patientRepository.countDistinctStates();
        long uniqueCountries = patientRepository.countDistinctCountries();
        Double avgAge = patientRepository.getAverageAge();

        List<Object[]> stateDist = patientRepository.findStateDistribution();
        Map<String, Long> topStates = new LinkedHashMap<>();
        for (int i = 0; i < Math.min(stateDist.size(), 5); i++) {
            Object[] row = stateDist.get(i);
            topStates.put((String) row[0], (Long) row[1]);
        }

        return ReportStatisticsDto.builder()
                .totalPatients(totalPatients)
                .maleCount(maleCount)
                .femaleCount(femaleCount)
                .otherCount(Math.max(0, otherCount))
                .uniqueStatesCount(uniqueStates)
                .uniqueCountriesCount(uniqueCountries)
                .averageAge(avgAge != null ? Math.round(avgAge * 10.0) / 10.0 : 0.0)
                .topStates(topStates)
                .build();
    }

    @Transactional(readOnly = true)
    public void exportPatientsCsv(HttpServletResponse response) throws IOException {
        log.info("Generating CSV patient report export");

        response.setContentType("text/csv");
        List<Patient> patients = patientRepository.findAllWithDetailsBy();
        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

        try (PrintWriter writer = response.getWriter()) {
            // Write CSV Header
            writer.println("Sequence ID,First Name,Middle Name,Last Name,Age,DOB,Gender,Street Address,City,State,Country,Zip Code,Hobbies,Created At");

            for (Patient p : patients) {
                String hobbies = p.getHobbies().stream()
                        .map(Hobby::getName)
                        .collect(Collectors.joining("; "));

                String street = p.getAddress() != null ? escapeCsv(p.getAddress().getStreetAddress()) : "";
                String city = p.getAddress() != null ? escapeCsv(p.getAddress().getCity()) : "";
                String state = (p.getAddress() != null && p.getAddress().getState() != null)
                        ? escapeCsv(p.getAddress().getState().getStateName()) : "";
                String country = (p.getAddress() != null && p.getAddress().getCountry() != null)
                        ? escapeCsv(p.getAddress().getCountry().getCountryName()) : "";
                String zip = p.getAddress() != null ? escapeCsv(p.getAddress().getZipCode()) : "";
                String dob = p.getDateOfBirth() != null ? p.getDateOfBirth().format(dateFormatter) : "";
                String createdAt = p.getCreatedAt() != null ? p.getCreatedAt().format(timeFormatter) : "";

                writer.printf("%s,%s,%s,%s,%d,%s,%s,%s,%s,%s,%s,%s,%s,%s%n",
                        escapeCsv(p.getPatientSequenceNumber()),
                        escapeCsv(p.getFirstName()),
                        escapeCsv(p.getMiddleName() != null ? p.getMiddleName() : ""),
                        escapeCsv(p.getLastName()),
                        p.getAge() != null ? p.getAge() : 0,
                        dob,
                        escapeCsv(p.getGender()),
                        street,
                        city,
                        state,
                        country,
                        zip,
                        escapeCsv(hobbies),
                        createdAt
                );
            }
        }
        log.info("CSV patient report generated successfully for [{}] patients", patients.size());
    }

    private String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
