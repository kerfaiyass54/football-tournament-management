package com.kerfaiyassine.manager.services;

import com.kerfaiyassine.manager.entities.Career;
import com.kerfaiyassine.manager.entities.Manager;
import com.kerfaiyassine.manager.enums.CareerStatus;
import com.kerfaiyassine.manager.repositories.CareerRepository;
import com.kerfaiyassine.manager.repositories.ManagerRepository;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.Document;
import org.bson.types.Decimal128;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Component;

/**
 * Idempotently migrates the former manager_offers and manager_career_history
 * collections into the single careers collection. Legacy collections are kept
 * untouched so the migration is non-destructive and can be retried on restart.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class ManagerCareerLegacyMigration implements ApplicationRunner {
    private final MongoTemplate mongo;
    private final CareerRepository careers;
    private final ManagerRepository managers;

    @Override
    public void run(ApplicationArguments args) {
        if (mongo.collectionExists("manager_offers")) migrateOffers();
        if (mongo.collectionExists("manager_career_history")) migrateHistory();
    }

    private void migrateOffers() {
        List<Document> offers = mongo.findAll(Document.class, "manager_offers");
        for (Document offer : offers) {
            String id = value(offer, "_id");
            String managerId = value(offer, "managerId");
            String teamId = value(offer, "teamId");
            if (id == null || managerId == null || teamId == null) continue;
            if (careers.existsById(id)) {
                linkCareerToManager(managerId, id);
                continue;
            }

            CareerStatus status = switch (String.valueOf(offer.get("status")).toUpperCase()) {
                case "ACCEPTED" -> CareerStatus.ACCEPTED;
                case "REJECTED", "REFUSED" -> CareerStatus.REFUSED;
                case "CANCELLED", "WITHDRAWN" -> CareerStatus.CANCELLED;
                default -> CareerStatus.PENDING;
            };
            Career career = Career.builder()
                    .id(id)
                    .managerId(managerId)
                    .teamId(teamId)
                    .duration(integer(offer.get("duration")))
                    .yearStart(integer(offer.get("yearStart")))
                    .renewable(bool(offer.get("renewable")))
                    .salary(decimal(offer.get("salary")))
                    .status(status)
                    .build();
            careers.save(career);
            linkCareerToManager(managerId, id);
        }
    }

    private void migrateHistory() {
        List<Document> history = mongo.findAll(Document.class, "manager_career_history");
        for (Document item : history) {
            String legacyId = value(item, "_id");
            String offerId = value(item, "offerId");
            String id = offerId != null && careers.existsById(offerId) ? offerId : legacyId;
            String managerId = value(item, "managerId");
            String teamId = value(item, "teamId");
            if (id == null || managerId == null || teamId == null) continue;
            if (careers.existsById(id)) {
                linkCareerToManager(managerId, id);
                continue;
            }

            Manager manager = managers.findById(managerId).orElse(null);
            boolean currentlyAssigned = manager != null && manager.getTeamIds() != null
                    && manager.getTeamIds().contains(teamId);
            Career career = Career.builder()
                    .id(id)
                    .managerId(managerId)
                    .teamId(teamId)
                    .duration(integer(item.get("duration")))
                    .yearStart(integer(item.get("yearStart")))
                    .renewable(bool(item.get("renewable")))
                    .status(currentlyAssigned ? CareerStatus.ACCEPTED : CareerStatus.FINISHED)
                    .build();
            careers.save(career);
            linkCareerToManager(managerId, id);
        }
    }

    private void linkCareerToManager(String managerId, String careerId) {
        managers.findById(managerId).ifPresent(manager -> {
            if (manager.getCareerIds() == null) manager.setCareerIds(new ArrayList<>());
            if (!manager.getCareerIds().contains(careerId)) {
                manager.getCareerIds().add(careerId);
                managers.save(manager);
            }
        });
    }

    private String value(Document document, String key) {
        Object raw = document.get(key);
        return raw == null ? null : raw.toString();
    }

    private Integer integer(Object raw) {
        return raw instanceof Number number ? number.intValue() : null;
    }

    private Boolean bool(Object raw) {
        return raw instanceof Boolean value ? value : null;
    }

    private BigDecimal decimal(Object raw) {
        if (raw instanceof Decimal128 value) return value.bigDecimalValue();
        if (raw instanceof BigDecimal value) return value;
        if (raw instanceof Number value) return BigDecimal.valueOf(value.doubleValue());
        return null;
    }
}
