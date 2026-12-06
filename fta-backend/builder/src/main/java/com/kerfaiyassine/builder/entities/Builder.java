package com.kerfaiyassine.builder.entities;

import com.kerfaiyassine.builder.enums.Expertise;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;
import lombok.*;

@Getter
@Setter
@lombok.Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "builders")
public class Builder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String name;

    @NotBlank
    @Size(max = 50)
    @Column(name = "country", nullable = false, length = 50)
    private String nationality;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Expertise expertise;

    @NotNull
    @Min(1800)
    @Column(nullable = false)
    private Integer yearEstablished;

    @NotNull
    @Positive
    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal price;

    // Cross-microservice links are IDs, never JPA entity relationships.
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "builder_stadium_links", joinColumns = @JoinColumn(name = "builder_id"))
    @Column(name = "stadium_id", nullable = false)
    @lombok.Builder.Default
    private Set<String> stadiumIds = new HashSet<>();

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "builder_field_links", joinColumns = @JoinColumn(name = "builder_id"))
    @Column(name = "field_id", nullable = false)
    @lombok.Builder.Default
    private Set<String> fieldIds = new HashSet<>();
}
