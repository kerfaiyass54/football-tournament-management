package com.kerfaiyassine.manager.controllers;
import com.kerfaiyassine.manager.dtos.ManagerOfferRequest;
import com.kerfaiyassine.manager.entities.ManagerCareer;
import com.kerfaiyassine.manager.entities.ManagerOffer;
import com.kerfaiyassine.manager.enums.ManagerOfferStatus;
import com.kerfaiyassine.manager.services.ManagerOfferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/manager")
@RequiredArgsConstructor
@CrossOrigin
@Validated
public class ManagerOfferController {
    private final ManagerOfferService offerService;
    //here is by team and manager


    @GetMapping("/careers/managers/{managerId}/history")
    public List<ManagerCareer> careerHistory(@PathVariable String managerId) { return offerService.careerHistory(managerId); }
    @GetMapping("/careers/{careerId}/managers/{managerId}")
    public ManagerCareer getCareer(@PathVariable String managerId, @PathVariable String careerId) { return offerService.getCareer(managerId, careerId); }
}
