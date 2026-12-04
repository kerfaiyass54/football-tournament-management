package com.kerfaiyassine.referee.controllers;
import com.kerfaiyassine.referee.dtos.RefereeDTO;
import com.kerfaiyassine.referee.services.RefereeService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/referee") @CrossOrigin("*")
public class RefereeController {
 private final RefereeService refereeService;
 public RefereeController(RefereeService refereeService){this.refereeService=refereeService;}
 @PostMapping("/") @Operation(summary="Create referee")
 public ResponseEntity<RefereeDTO> saveReferee(@RequestBody RefereeDTO dto){return ResponseEntity.ok(refereeService.addReferee(dto));}
 @GetMapping("") @Operation(summary="See paged referees")
 public ResponseEntity<Page<RefereeDTO>> getAllReferees(@RequestParam int page,@RequestParam int size){return ResponseEntity.ok(refereeService.getReferees(page,size));}
 @GetMapping("/by-name") @Operation(summary="Get referee by name")
 public ResponseEntity<RefereeDTO> getRefereeByName(@RequestParam String name){return ResponseEntity.ok(refereeService.getRefereeByName(name));}
 @GetMapping("/{id}") @Operation(summary="Get referee by id")
 public ResponseEntity<RefereeDTO> getReferee(@PathVariable Integer id){return ResponseEntity.ok(refereeService.getReferee(id));}
 @DeleteMapping("/{id}") @Operation(summary="Delete a referee")
 public ResponseEntity<Void> deleteReferee(@PathVariable Integer id){refereeService.deleteReferee(id);return ResponseEntity.noContent().build();}
}
