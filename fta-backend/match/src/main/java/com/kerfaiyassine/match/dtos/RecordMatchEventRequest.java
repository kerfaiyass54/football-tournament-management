package com.kerfaiyassine.match.dtos;

import jakarta.validation.constraints.*;
import java.util.Map;

public record RecordMatchEventRequest(
        @NotBlank
                @Pattern(
                        regexp =
                                "KICK_OFF|GOAL|OWN_GOAL|SHOT|SHOT_ON_TARGET|SAVE|FOUL|OFFSIDE|CORNER|THROW_IN|FREE_KICK|PENALTY|YELLOW_CARD|RED_CARD|SUBSTITUTION|HALF_TIME|SECOND_HALF|FULL_TIME|POSSESSION_TICK|PASS_COMPLETED|CROSS|TACKLE|INJURY_STOPPAGE|VAR_REVIEW|OTHER",
                        flags = Pattern.Flag.CASE_INSENSITIVE)
                String type,
        @NotBlank
                @Pattern(
                        regexp = "FIRST_HALF|HALF_TIME|SECOND_HALF|EXTRA_TIME_FIRST|EXTRA_TIME_SECOND|PENALTIES",
                        flags = Pattern.Flag.CASE_INSENSITIVE)
                String period,
        @Min(0) @Max(150) int minute,
        @Min(0) @Max(30) int addedTime,
        @NotBlank @Size(max = 2000) String description,
        @NotBlank String refereeId,
        @NotBlank @Pattern(regexp = "CONFIRMED|REJECTED|PENDING", flags = Pattern.Flag.CASE_INSENSITIVE)
                String decision,
        String teamId,
        String playerId,
        String relatedPlayerId,
        Map<String, Object> metadata) {}
