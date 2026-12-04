package com.kerfaiyassine.supporter.DTOs;
import com.kerfaiyassine.supporter.enums.Continent;
import lombok.*;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class LocationDTO {
 private String id;
 // name is retained as a compatibility alias for city.
 private String name;
 private String country;
 private Continent continent;
 private String city;
 private String street;
 private Integer number;
}
