package com.kerfaiyassine.manager.entities;

import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "manager_career_history")
public class ManagerCareer {
    @MongoId(FieldType.STRING)
    private String id;

    private String managerId;
    private String teamId;
    private Integer duration;
    private Integer yearStart;
    private Boolean renewable;
    private String offerId;
}
