package com.globusmedical.poc.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.globusmedical.poc.dto.ApiErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;

@Slf4j
@Component
public class JwtAccessDeniedHandler implements AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    public JwtAccessDeniedHandler() {
        this.objectMapper = new ObjectMapper();
        this.objectMapper.registerModule(new JavaTimeModule());
    }

    @Override
    public void handle(HttpServletRequest request,
                       HttpServletResponse response,
                       AccessDeniedException accessDeniedException) throws IOException {
        String requestId = MDC.get(CorrelationIdFilter.MDC_REQUEST_ID_KEY);
        String username = MDC.get(JwtAuthenticationFilter.MDC_USERNAME_KEY);
        log.warn("Access denied for user [{}] to [{} {}]: {} (RequestID: {})",
                username, request.getMethod(), request.getRequestURI(), accessDeniedException.getMessage(), requestId);

        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setStatus(HttpServletResponse.SC_FORBIDDEN);

        ApiErrorResponse errorResponse = ApiErrorResponse.builder()
                .timestamp(LocalDateTime.now())
                .status(HttpServletResponse.SC_FORBIDDEN)
                .error("FORBIDDEN")
                .message("You do not have sufficient permissions to perform this operation. Required Role: ROLE_ADMIN.")
                .path(request.getRequestURI())
                .requestId(requestId)
                .build();

        objectMapper.writeValue(response.getOutputStream(), errorResponse);
    }
}
