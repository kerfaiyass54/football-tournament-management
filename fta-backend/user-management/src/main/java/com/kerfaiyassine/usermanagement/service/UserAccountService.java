package com.kerfaiyassine.usermanagement.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.usermanagement.api.UserAccountRequest;
import com.kerfaiyassine.usermanagement.model.*;
import com.kerfaiyassine.usermanagement.repository.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserAccountService {
    private final UserAccountRepository users;
    private final UserEventOutboxRepository outbox;
    private final KeycloakAdminClient keycloak;
    private final ObjectMapper mapper;
    public UserAccountService(UserAccountRepository users, UserEventOutboxRepository outbox, KeycloakAdminClient keycloak, ObjectMapper mapper) {
        this.users=users; this.outbox=outbox; this.keycloak=keycloak; this.mapper=mapper;
    }
    @Transactional
    public UserAccount create(UserAccountRequest request) {
        Map<String,Object> representation=new LinkedHashMap<>();
        representation.put("username",request.username()); representation.put("email",request.email());
        representation.put("firstName",request.firstName()); representation.put("lastName",request.lastName());
        representation.put("enabled",true); representation.put("emailVerified",false);
        representation.put("credentials",List.of(Map.of("type","password","value",request.temporaryPassword(),"temporary",true)));
        representation.put("attributes",Map.of("actorType",List.of(Objects.toString(request.actorType(),"")),
            "actorReferenceId",List.of(Objects.toString(request.actorReferenceId(),""))));
        String keycloakId=keycloak.createUser(representation);
        UserAccount user=new UserAccount();
        user.setKeycloakId(keycloakId); user.setUsername(request.username()); user.setEmail(request.email());
        user.setFirstName(request.firstName()); user.setLastName(request.lastName());
        user.setActorType(request.actorType()); user.setActorReferenceId(request.actorReferenceId());
        user=users.save(user);
        publishEvent(user,"USER_CREATED");
        return user;
    }
    @Transactional
    public UserAccount setEnabled(String keycloakId, boolean enabled) {
        UserAccount user=users.findByKeycloakId(keycloakId).orElseThrow();
        keycloak.setEnabled(keycloakId,enabled); user.setEnabled(enabled);
        user=users.save(user); publishEvent(user,enabled?"USER_ENABLED":"USER_DISABLED"); return user;
    }
    @Transactional(readOnly=true)
    public List<UserAccount> all(){ return users.findAll(); }
    private void publishEvent(UserAccount user,String type) {
        try {
            Map<String,Object> event=new LinkedHashMap<>();
            event.put("eventId",UUID.randomUUID().toString()); event.put("eventType",type);
            event.put("keycloakId",user.getKeycloakId()); event.put("username",user.getUsername());
            event.put("email",user.getEmail()); event.put("actorType",user.getActorType());
            event.put("actorReferenceId",user.getActorReferenceId()); event.put("enabled",user.isEnabled());
            event.put("roles",user.getRoles()); event.put("version",user.getVersion());
            UserEventOutbox row=new UserEventOutbox(); row.setId(UUID.randomUUID());
            row.setAggregateId(user.getKeycloakId()); row.setEventType(type);
            row.setPayload(mapper.writeValueAsString(event)); outbox.save(row);
        } catch(Exception e) { throw new IllegalStateException("Unable to serialize identity event",e); }
    }
}