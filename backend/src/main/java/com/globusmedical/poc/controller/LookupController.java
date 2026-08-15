package com.globusmedical.poc.controller;

import com.globusmedical.poc.dto.CountryDto;
import com.globusmedical.poc.dto.HobbyDto;
import com.globusmedical.poc.dto.StateDto;
import com.globusmedical.poc.service.LookupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lookups")
@RequiredArgsConstructor
@Tag(name = "Lookups", description = "Relational master data lookups for Countries, States, and Hobbies")
public class LookupController {

    private final LookupService lookupService;

    @GetMapping("/countries")
    @Operation(summary = "Get list of all countries for searchable select")
    public ResponseEntity<List<CountryDto>> getCountries() {
        return ResponseEntity.ok(lookupService.getAllCountries());
    }

    @GetMapping("/states")
    @Operation(summary = "Get list of states, optionally filtered by country ID for cascading dropdown")
    public ResponseEntity<List<StateDto>> getStates(@RequestParam(required = false) Long countryId) {
        return ResponseEntity.ok(lookupService.getStatesByCountry(countryId));
    }

    @GetMapping("/hobbies")
    @Operation(summary = "Get list of master hobbies for multi-select")
    public ResponseEntity<List<HobbyDto>> getHobbies() {
        return ResponseEntity.ok(lookupService.getAllHobbies());
    }
}
