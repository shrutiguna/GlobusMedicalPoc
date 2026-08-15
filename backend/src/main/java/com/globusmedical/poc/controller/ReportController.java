package com.globusmedical.poc.controller;

import com.globusmedical.poc.dto.ReportStatisticsDto;
import com.globusmedical.poc.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Tag(name = "Reports & Analytics", description = "Endpoints for patient summary reporting, analytics, and CSV data export")
@SecurityRequirement(name = "bearerAuth")
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/statistics")
    @Operation(summary = "Get dynamic patient statistics (total count, gender breakdown, distinct states)")
    public ResponseEntity<ReportStatisticsDto> getStatistics() {
        ReportStatisticsDto stats = reportService.getStatistics();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/export/csv")
    @Operation(summary = "Export all patient transactions as CSV file")
    public void exportCsv(HttpServletResponse response) throws IOException {
        reportService.exportPatientsCsv(response);
    }
}
