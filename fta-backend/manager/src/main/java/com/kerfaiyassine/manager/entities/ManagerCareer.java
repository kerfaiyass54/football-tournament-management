package com.kerfaiyassine.manager.entities;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "manager_career_history")
public class ManagerCareer {
    @Id private String id;
    private String managerId;
    private String teamId;
    private Integer duration;
    private Integer yearStart;
    private Boolean renewable;
    private String offerId;
}
