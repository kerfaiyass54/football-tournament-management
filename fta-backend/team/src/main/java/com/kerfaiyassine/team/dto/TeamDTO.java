package com.kerfaiyassine.team.dto;

import com.kerfaiyassine.team.enums.TeamStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TeamDTO {
    private String id;
    private String name;
    private String city;
    private Integer ranking;
    private LocalDate creationDate;
    private String color1;
    private String color2;
    private TeamStatus status;
    private Integer establishYear;
    private BigDecimal budget;
    private String stadiumId;
    private List<String> playerIds;
    private List<String> contractIds;
    private List<String> managerIds;
    private List<String> careerIds;
    private List<String> transferIds;
}
