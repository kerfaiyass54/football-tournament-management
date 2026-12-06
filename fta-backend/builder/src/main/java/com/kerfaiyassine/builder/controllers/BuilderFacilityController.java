package com.kerfaiyassine.builder.controllers;

import com.kerfaiyassine.builder.services.BuilderFacilityService;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/builder/{builderId}/facilities")
@RequiredArgsConstructor
@CrossOrigin
public class BuilderFacilityController {
    private final BuilderFacilityService facilityService;

    // this is for the builder to get all the stadiums and fields that he has linked to his account, and also to link
    // and unlink them

    @GetMapping("/stadiums")
    public Set<String> getStadiums(@PathVariable Integer builderId) {
        return facilityService.getStadiumIds(builderId);
    }
    // make any getting paginated instead of anything else, and make sure to add the pagination parameters in the
    // request mapping add alo filter sort and page

    @GetMapping("/fields")
    public Set<String> getFields(@PathVariable Integer builderId) {
        return facilityService.getFieldIds(builderId);
    }

    @PostMapping("/fields/{fieldId}")
    @ResponseStatus(HttpStatus.CREATED)
    public Set<String> linkField(@PathVariable Integer builderId, @PathVariable String fieldId) {
        return facilityService.linkField(builderId, fieldId);
    }

    @DeleteMapping("/fields/{fieldId}")
    public Set<String> unlinkField(@PathVariable Integer builderId, @PathVariable String fieldId) {
        return facilityService.unlinkField(builderId, fieldId);
    }
}
