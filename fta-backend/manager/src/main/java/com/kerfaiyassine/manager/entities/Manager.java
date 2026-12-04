package com.kerfaiyassine.manager.entities;

import com.kerfaiyassine.manager.enums.ManagerStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "managers")
public class Manager {
    @Id private String id;
    @NotBlank @Size(max = 100) private String name;
    private Integer yearOfBirth;
    @NotBlank @Size(max = 100) private String nationality;
    private String careerStatus;
    private ManagerStatus status;
    @Builder.Default private List<String> careerIds = new ArrayList<>();
    @Builder.Default private List<String> teamIds = new ArrayList<>();
}
