package com.kerfaiyassine.supporter.services;
import com.kerfaiyassine.supporter.DTOs.LocationDTO;
import com.kerfaiyassine.supporter.entities.Location;
import com.kerfaiyassine.supporter.enums.Continent;
import com.kerfaiyassine.supporter.repositories.LocationRepository;
import com.kerfaiyassine.supporter.repositories.SupporterRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
@Service @Slf4j
public class LocationService {
 private final LocationRepository locationRepository;
 private final SupporterRepository supporterRepository;
 public LocationService(LocationRepository locationRepository,SupporterRepository supporterRepository){this.locationRepository=locationRepository;this.supporterRepository=supporterRepository;}
 public LocationDTO mapToDTO(Location location){return LocationDTO.builder().id(location.getId()).name(location.getCity()).city(location.getCity()).street(location.getStreet()).number(location.getNumber()).continent(location.getContinent()).build();}
 public LocationDTO saveLocation(LocationDTO dto){
  String city=dto.getCity()!=null?dto.getCity():dto.getName();
  if(city==null||city.isBlank()||dto.getStreet()==null||dto.getStreet().isBlank())throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"City and street are required");
  Location location=Location.builder().city(city).street(dto.getStreet()).number(dto.getNumber()==null?0:dto.getNumber()).continent(dto.getContinent()).build();
  return mapToDTO(locationRepository.save(location));
 }
 public LocationDTO getLocation(String city){return mapToDTO(locationRepository.findByCity(city).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Location not found")));}
 public List<LocationDTO> getLocations(){return locationRepository.findAll().stream().map(this::mapToDTO).toList();}
 public void deleteLocation(String city){Location location=locationRepository.findByCity(city).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Location not found"));if(supporterRepository.countByLocationId(location.getId())>0)throw new ResponseStatusException(HttpStatus.CONFLICT,"Location is assigned to supporters");locationRepository.delete(location);}
 public int numberOfHabitants(String city){Location location=locationRepository.findByCity(city).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Location not found"));return Math.toIntExact(supporterRepository.countByLocationId(location.getId()));}
 public Page<LocationDTO> getLocationsPage(int page,int size){return locationRepository.findAll(PageRequest.of(page,size)).map(this::mapToDTO);}
 public Page<LocationDTO> getLocationsPageByContinent(int page,int size,Continent continent){return locationRepository.findByContinent(continent,PageRequest.of(page,size)).map(this::mapToDTO);}
}
