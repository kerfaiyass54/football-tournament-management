package com.kerfaiyassine.match.dtos;
import jakarta.validation.constraints.*;
import java.util.Map;
public record RecordMatchEventRequest(
 @NotBlank String type,
 @NotBlank String period,
 @Min(0) @Max(150) int minute,
 @Min(0) @Max(30) int addedTime,
 @NotBlank @Size(max=2000) String description,
 @NotBlank String refereeId,
 @NotBlank String decision,
 String teamId,
 String playerId,
 String relatedPlayerId,
 Map<String,Object> metadata
) {}
