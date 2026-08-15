package com.globusmedical.poc.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.event.AbstractAuthenticationFailureEvent;
import org.springframework.security.authentication.event.AuthenticationSuccessEvent;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class AuthenticationEventListener {

    @EventListener
    public void onSuccess(AuthenticationSuccessEvent event) {
        Object principal = event.getAuthentication().getPrincipal();
        String username = (principal instanceof UserDetails userDetails) ? userDetails.getUsername() : principal.toString();
        log.info("SECURITY AUDIT: Successful login for user [{}] with authorities: {}",
                username, event.getAuthentication().getAuthorities());
    }

    @EventListener
    public void onFailure(AbstractAuthenticationFailureEvent event) {
        String username = (event.getAuthentication() != null) ? event.getAuthentication().getName() : "UNKNOWN";
        log.warn("SECURITY AUDIT: Failed authentication attempt for user [{}] - Reason: {}",
                username, event.getException().getMessage());
    }
}
