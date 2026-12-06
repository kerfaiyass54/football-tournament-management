package com.kerfaiyassine.usermanagement.service;

import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;

@Component
public class KeycloakAdminClient {
    private final RestClient client;
    private final String realm, clientId, clientSecret;
    public KeycloakAdminClient(RestClient.Builder builder,
        @Value("${app.keycloak.base-url}") String baseUrl,
        @Value("${app.keycloak.realm}") String realm,
        @Value("${app.keycloak.client-id}") String clientId,
        @Value("${app.keycloak.client-secret}") String clientSecret) {
        this.client=builder.baseUrl(baseUrl).build(); this.realm=realm; this.clientId=clientId; this.clientSecret=clientSecret;
    }
    private String token() {
        var form=new LinkedMultiValueMap<String,String>();
        form.add("grant_type","client_credentials"); form.add("client_id",clientId); form.add("client_secret",clientSecret);
        Map<?,?> response=client.post().uri("/realms/"+realm+"/protocol/openid-connect/token")
            .contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().body(Map.class);
        return Objects.toString(response.get("access_token"));
    }
    public String createUser(Map<String,Object> user) {
        var response=client.post().uri("/admin/realms/"+realm+"/users").header(HttpHeaders.AUTHORIZATION,"Bearer "+token())
            .contentType(MediaType.APPLICATION_JSON).body(user).retrieve().toBodilessEntity();
        String location=response.getHeaders().getFirst(HttpHeaders.LOCATION);
        if(location==null) throw new IllegalStateException("Keycloak did not return the created user location");
        return location.substring(location.lastIndexOf('/')+1);
    }
    public void setEnabled(String id, boolean enabled) {
        client.put().uri("/admin/realms/"+realm+"/users/"+id).header(HttpHeaders.AUTHORIZATION,"Bearer "+token())
            .contentType(MediaType.APPLICATION_JSON).body(Map.of("enabled",enabled)).retrieve().toBodilessEntity();
    }
}