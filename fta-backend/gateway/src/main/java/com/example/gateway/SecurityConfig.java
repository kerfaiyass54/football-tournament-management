package com.example.gateway;

import java.util.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain gatewaySecurity(HttpSecurity http) throws Exception {
        return http.csrf(csrf -> csrf.disable())
            .cors(cors -> {})
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health", "/actuator/info").permitAll()
                .requestMatchers("/api/identity/**", "/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/organizer/**").hasAnyRole("ORGANIZER","ADMIN")
                .requestMatchers("/api/referee/**").hasAnyRole("REFEREE","ADMIN")
                .requestMatchers("/api/builder/**").hasAnyRole("BUILDER","ADMIN")
                .requestMatchers("/api/supporter/**").hasAnyRole("SUPPORTER","ADMIN")
                .requestMatchers("/api/team/**").hasAnyRole("TEAM","MANAGER","ADMIN")
                .requestMatchers("/api/player/**").hasAnyRole("PLAYER","MANAGER","TEAM","ADMIN")
                .requestMatchers("/api/tournament/**", "/api/match/**").authenticated()
                .anyRequest().authenticated())
            .oauth2ResourceServer(oauth -> oauth.jwt(jwt -> jwt.jwtAuthenticationConverter(realmRoles())))
            .build();
    }

    @Bean
    Converter<Jwt, AbstractAuthenticationToken> realmRoles() {
        return jwt -> {
            Set<GrantedAuthority> authorities = new HashSet<>();
            Object realmAccess = jwt.getClaims().get("realm_access");
            if (realmAccess instanceof Map<?,?> map && map.get("roles") instanceof Collection<?> roles) {
                roles.stream().map(Object::toString)
                    .map(role -> new SimpleGrantedAuthority("ROLE_" + role))
                    .forEach(authorities::add);
            }
            return new JwtAuthenticationToken(jwt, authorities, jwt.getClaimAsString("preferred_username"));
        };
    }
}