package com.globusmedical.poc.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    public static final String BEARER_AUTH_SCHEME = "bearerAuth";

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Globus Medical - Patient Transaction & Reporting API")
                        .version("1.0.0")
                        .description("RESTful API services for Globus Medical patient transactions, relational lookups, reporting, and JWT-secured clinical data management.")
                        .contact(new Contact()
                                .name("Globus Medical POC Engineering Team")
                                .email("engineering@globusmedical.com")
                                .url("https://www.globusmedical.com"))
                        .license(new License()
                                .name("Proprietary")
                                .url("https://www.globusmedical.com")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER_AUTH_SCHEME))
                .components(new Components()
                        .addSecuritySchemes(BEARER_AUTH_SCHEME,
                                new SecurityScheme()
                                        .name(BEARER_AUTH_SCHEME)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Enter your valid JWT token obtained from `/api/auth/login` to authenticate API calls.")));
    }
}
