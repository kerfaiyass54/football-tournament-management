package com.example.gateway;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain gatewaySecurity(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/actuator/health", "/actuator/info").permitAll()
                .requestMatchers("/api/identity/**", "/api/admin/**", "/api/analytics/**").hasRole("ADMIN")
                .requestMatchers("/api/organizer/**").hasAnyRole("ORGANIZER", "ADMIN")
                .requestMatchers("/api/referee/**").hasAnyRole("REFEREE", "ADMIN")
                .requestMatchers("/api/builder/**", "/api/stadium/**").hasAnyRole("BUILDER", "ADMIN")
                .requestMatchers("/api/supporter/**", "/api/ticket/**").hasAnyRole("SUPPORTER", "ADMIN")
                .requestMatchers("/api/team/**").hasAnyRole("TEAM", "MANAGER", "ADMIN")
                .requestMatchers("/api/player/**").hasAnyRole("PLAYER", "MANAGER", "TEAM", "ADMIN")
                .requestMatchers("/api/manager/**").hasAnyRole("MANAGER", "ADMIN")
                .requestMatchers("/api/training/**").hasAnyRole("PLAYER", "MANAGER", "TEAM", "BUILDER", "ORGANIZER", "ADMIN")
                .requestMatchers("/api/injury/**").hasAnyRole("PLAYER", "MANAGER", "TEAM", "ADMIN")
                .requestMatchers("/api/tournament/**", "/api/match/**")
                    .hasAnyRole("ORGANIZER", "TEAM", "MANAGER", "PLAYER", "REFEREE", "SUPPORTER", "ADMIN")
                .requestMatchers("/api/ai-explainer/**", "/api/team-statistics/**", "/api/tournament-statistics/**")
                    .authenticated()
                .anyRequest().denyAll())
            .oauth2ResourceServer(oauth -> oauth.jwt(jwt -> jwt.jwtAuthenticationConverter(realmRoles())))
            .build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cors = new CorsConfiguration();
        cors.setAllowedOrigins(List.of("http://localhost:4200"));
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        cors.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "Origin"));
        cors.setExposedHeaders(List.of("Location"));
        cors.setAllowCredentials(false);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cors);
        return source;
    }

    @Bean
    Converter<Jwt, AbstractAuthenticationToken> realmRoles() {
        return jwt -> {
            Set<GrantedAuthority> authorities = new HashSet<>();
            Object realmAccess = jwt.getClaims().get("realm_access");
            if (realmAccess instanceof Map<?, ?> map && map.get("roles") instanceof Collection<?> roles) {
                roles.stream()
                    .map(Object::toString)
                    .map(role -> new SimpleGrantedAuthority("ROLE_" + role))
                    .forEach(authorities::add);
            }
            return new JwtAuthenticationToken(
                jwt, authorities, jwt.getClaimAsString("preferred_username"));
        };
    }
}