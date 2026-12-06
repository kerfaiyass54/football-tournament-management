package com.kerfaiyassine.team.config;

import java.util.Collection;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health", "/actuator/info").permitAll()
                .requestMatchers(HttpMethod.GET, "/team/**").hasAnyRole("TEAM", "MANAGER", "ORGANIZER", "PLAYER", "SUPPORTER", "REFEREE", "ADMIN")
                .requestMatchers(HttpMethod.HEAD, "/team/**").hasAnyRole("TEAM", "MANAGER", "ORGANIZER", "PLAYER", "SUPPORTER", "REFEREE", "ADMIN")
                .anyRequest().hasAnyRole("TEAM", "MANAGER", "ORGANIZER", "ADMIN"))
            .oauth2ResourceServer(oauth -> oauth.jwt(jwt -> jwt.jwtAuthenticationConverter(realmRoles())))
            .build();
    }

    @Bean
    Converter<Jwt, AbstractAuthenticationToken> realmRoles() {
        return jwt -> {
            Set<GrantedAuthority> authorities = new HashSet<>();
            Object access = jwt.getClaims().get("realm_access");
            if (access instanceof Map<?, ?> map && map.get("roles") instanceof Collection<?> roles) {
                roles.stream().map(Object::toString)
                    .map(role -> new SimpleGrantedAuthority("ROLE_" + role))
                    .forEach(authorities::add);
            }
            return new JwtAuthenticationToken(jwt, authorities, jwt.getClaimAsString("preferred_username"));
        };
    }
}