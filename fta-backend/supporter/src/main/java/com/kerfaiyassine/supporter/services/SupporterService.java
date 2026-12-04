package com.kerfaiyassine.supporter.services;
import com.kerfaiyassine.supporter.DTOs.SupporterDTO;
import com.kerfaiyassine.supporter.entities.*;
import com.kerfaiyassine.supporter.repositories.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
@Service @Slf4j
public class SupporterService {
 private final SupporterRepository supporterRepository;
 private final LocationRepository locationRepository;
 public SupporterService(SupporterRepository supporterRepository,LocationRepository locationRepository){this.supporterRepository=supporterRepository;this.locationRepository=locationRepository;}
 public SupporterDTO mapToDTO(Supporter s){return new SupporterDTO(s.getId(),s.getName(),s.getAge(),s.getNationality(),s.getLocationId());}
 public SupporterDTO save(SupporterDTO dto){
  if(dto.getLocationId()!=null&&!locationRepository.existsById(dto.getLocationId()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Location not found");
  Supporter s=Supporter.builder().name(dto.getName()).age(dto.getAge()).nationality(dto.getNationality()).locationId(dto.getLocationId()).build();
  Supporter saved=supporterRepository.save(s);refreshLocationCount(saved.getLocationId());return mapToDTO(saved);
 }
 public SupporterDTO getSupporterByID(String id){return supporterRepository.findById(id).map(this::mapToDTO).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Supporter not found"));}
 public Page<SupporterDTO> getSupportersByLocation(String location,int page,int size){return supporterRepository.findSupporterByLocationId(location,PageRequest.of(page,size)).map(this::mapToDTO);}
 public List<SupporterDTO> getAllSupporters(){return supporterRepository.findAll().stream().map(this::mapToDTO).toList();}
 public void deleteSupporterByID(String id){Supporter s=supporterRepository.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Supporter not found"));supporterRepository.delete(s);refreshLocationCount(s.getLocationId());}
 public SupporterDTO getByName(String name){Supporter s=supporterRepository.findSupporterByName(name);if(s==null)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Supporter not found");return mapToDTO(s);}
 public Page<SupporterDTO> getByNationality(String nationality,int page,int size){return supporterRepository.findSupporterByNationality(nationality,PageRequest.of(page,size)).map(this::mapToDTO);}
 public void assignLocation(String locationName,String name){Location l=locationRepository.findByCity(locationName).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Location not found"));Supporter s=supporterRepository.findSupporterByName(name);if(s==null)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Supporter not found");String previous=s.getLocationId();s.setLocationId(l.getId());supporterRepository.save(s);refreshLocationCount(previous);refreshLocationCount(l.getId());}
 public Page<SupporterDTO> getAllSupportersPaged(int page,int size){return supporterRepository.findAll(PageRequest.of(page,size)).map(this::mapToDTO);}
 private void refreshLocationCount(String id){if(id!=null)locationRepository.findById(id).ifPresent(l->{l.setNumber(Math.toIntExact(supporterRepository.countByLocationId(id)));locationRepository.save(l);});}
}
