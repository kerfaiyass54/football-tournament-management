package com.kerfaiyassine.referee;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.jwt.JwtDecoder;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class RefereeApplicationTests {

    @Autowired
    private JwtDecoder jwtDecoder;

    @Test
    void contextLoads() { assertNotNull(jwtDecoder, "Keycloak JWT decoder must be configured for secured APIs"); }
}
