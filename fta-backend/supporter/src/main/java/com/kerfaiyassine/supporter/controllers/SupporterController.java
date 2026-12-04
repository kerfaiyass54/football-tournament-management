package com.kerfaiyassine.supporter.controllers;

import com.kerfaiyassine.supporter.DTOs.LocationSupporter;
import com.kerfaiyassine.supporter.DTOs.SupporterDTO;
import com.kerfaiyassine.supporter.entities.Supporter;
import com.kerfaiyassine.supporter.services.SupporterService;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/supporter")
@CrossOrigin("*")
public class SupporterController {
    private final SupporterService supporterService;
    public SupporterController(SupporterService supporterService) { this.supporterService = supporterService; }

    @PostMapping("/")
    public ResponseEntity<SupporterDTO> addSupporter(@RequestBody SupporterDTO supporter) {
        return new ResponseEntity<>(supporterService.save(supporter), HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SupporterDTO> getSupporter(@PathVariable String id) {
        return ResponseEntity.ok(supporterService.getSupporterByID(id));
    }

    @GetMapping("/search/location")
    public ResponseEntity<Page<SupporterDTO>> getSupporterByLocation(@RequestParam String location,
            @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {
        return ResponseEntity.ok(supporterService.getSupportersByLocation(location,page,size));
    }

    @GetMapping("/list")
    public ResponseEntity<List<SupporterDTO>> getAllSupporters() {
        return ResponseEntity.ok(supporterService.getAllSupporters());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSupporter(@PathVariable String id) {
        supporterService.deleteSupporterByID(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/name/{name}")
    public ResponseEntity<SupporterDTO> getSupporterByName(@PathVariable String name) {
        return ResponseEntity.ok(supporterService.getByName(name));
    }

    @GetMapping("/search/nationality")
    public ResponseEntity<Page<SupporterDTO>> getAllSupportersByNationality(@RequestParam String nationality,
            @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {
        return ResponseEntity.ok(supporterService.getByNationality(nationality,page,size));
    }

    @PutMapping("/location")
    public ResponseEntity<Void> assignLocation(@RequestBody LocationSupporter locationSupporter) {
        supporterService.assignLocation(locationSupporter.getLocationName(),locationSupporter.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/page")
    public ResponseEntity<Page<SupporterDTO>> getAllSupportersPaged(@RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="20") int size) {
        return ResponseEntity.ok(supporterService.getAllSupportersPaged(page,size));
    }
}
