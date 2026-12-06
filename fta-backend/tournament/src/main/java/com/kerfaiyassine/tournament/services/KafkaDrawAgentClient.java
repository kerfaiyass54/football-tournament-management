package com.kerfaiyassine.tournament.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@Slf4j
public class KafkaDrawAgentClient {
    private final KafkaTemplate<String, Object> kafka;
    private final ObjectMapper objectMapper;
    private final Map<String, CompletableFuture<JsonNode>> pending = new ConcurrentHashMap<>();

    @Value("${app.kafka.topics.tournament-draw-requests:tournament.draw.requests}")
    private String requestTopic;

    @Value("${app.kafka.draw-agent.timeout-seconds:90}")
    private long timeoutSeconds;

    public KafkaDrawAgentClient(
            @Qualifier("tournamentDrawKafkaTemplate") KafkaTemplate<String, Object> kafka, ObjectMapper objectMapper) {
        this.kafka = kafka;
        this.objectMapper = objectMapper;
    }

    public JsonNode generate(String tournamentId, Map<String, Object> drawRequest) {
        String requestId = UUID.randomUUID().toString();
        CompletableFuture<JsonNode> responseFuture = new CompletableFuture<>();
        pending.put(requestId, responseFuture);

        Map<String, Object> envelope = Map.of(
                "requestId", requestId,
                "tournamentId", tournamentId,
                "requestedAt", Instant.now().toString(),
                "drawRequest", drawRequest);

        try {
            kafka.send(requestTopic, tournamentId, envelope).get(10, TimeUnit.SECONDS);
            JsonNode response = responseFuture.get(timeoutSeconds, TimeUnit.SECONDS);
            if (!"COMPLETED".equals(response.path("status").asText())) {
                throw new ResponseStatusException(
                        HttpStatus.UNPROCESSABLE_ENTITY,
                        "Tournament draw agent rejected the request: "
                                + response.path("error").asText("unknown error"));
            }
            JsonNode result = response.path("result");
            if (result.isMissingNode() || result.isNull()) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Draw agent returned an empty result");
            }
            return result;
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Tournament draw request was interrupted", exception);
        } catch (TimeoutException exception) {
            throw new ResponseStatusException(
                    HttpStatus.GATEWAY_TIMEOUT, "Tournament draw agent did not respond in time", exception);
        } catch (ExecutionException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Tournament draw request could not be completed", exception.getCause());
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Could not publish tournament draw request", exception);
        } finally {
            pending.remove(requestId);
        }
    }

    @KafkaListener(
            topics = "${app.kafka.topics.tournament-draw-results:tournament.draw.completed}",
            groupId = "${app.kafka.draw-result-group:tournament-service-draw-results-${random.uuid}}",
            containerFactory = "drawResultKafkaListenerContainerFactory")
    public void receiveResult(String rawMessage) {
        try {
            JsonNode response = objectMapper.readTree(rawMessage);
            String requestId = response.path("requestId").asText();
            CompletableFuture<JsonNode> future = pending.get(requestId);
            if (future != null) {
                future.complete(response);
            } else {
                log.debug("Ignoring late or already timed-out tournament draw response {}", requestId);
            }
        } catch (Exception exception) {
            log.error("Unable to parse tournament draw result message", exception);
        }
    }
}
