package com.kerfaiyassine.stadium.services;

import com.kerfaiyassine.stadium.entities.Operation;
import com.kerfaiyassine.stadium.entities.Stadium;
import com.kerfaiyassine.stadium.enums.OperationStatus;
import com.kerfaiyassine.stadium.enums.OperationType;
import com.kerfaiyassine.stadium.repositories.OperationRepository;
import com.kerfaiyassine.stadium.repositories.StadiumRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StadiumServiceTest {
    @Mock private StadiumRepository stadiumRepository;
    @Mock private OperationRepository operationRepository;
    @InjectMocks private StadiumService stadiumService;

    @BeforeEach
    void stadiumExists() {
        when(stadiumRepository.findById("stadium-1"))
                .thenReturn(Optional.of(Stadium.builder().id("stadium-1").name("Northstar").city("Munich").capacity(25000).build()));
    }

    @Test
    void reportsOverlappingOperationsAndNotReady() {
        Operation first = operation("op-1", "2026-12-05T10:00:00Z", "2026-12-05T12:00:00Z", OperationStatus.PLANNED);
        Operation second = operation("op-2", "2026-12-05T11:00:00Z", "2026-12-05T11:30:00Z", OperationStatus.PLANNED);
        when(operationRepository.findByStadiumIdOrderByStartTimeAsc("stadium-1")).thenReturn(List.of(first, second));

        var result = stadiumService.verifyOperations("stadium-1");

        assertFalse(result.readyForUse());
        assertEquals(List.of("op-1", "op-2"), result.overlappingOperationIds());
        assertEquals(2, result.planned());
    }

    @Test
    void allowsBackToBackOperationsAndIgnoresCancelledOperations() {
        Operation first = operation("op-1", "2026-12-05T10:00:00Z", "2026-12-05T11:00:00Z", OperationStatus.PLANNED);
        Operation next = operation("op-2", "2026-12-05T11:00:00Z", "2026-12-05T12:00:00Z", OperationStatus.PLANNED);
        Operation cancelled = operation("op-3", "2026-12-05T10:30:00Z", "2026-12-05T11:30:00Z", OperationStatus.CANCELLED);
        when(operationRepository.findByStadiumIdOrderByStartTimeAsc("stadium-1"))
                .thenReturn(List.of(first, cancelled, next));

        var result = stadiumService.verifyOperations("stadium-1");

        assertTrue(result.readyForUse());
        assertTrue(result.overlappingOperationIds().isEmpty());
        assertEquals(1, result.cancelled());
    }

    @Test
    void reportsActiveOperationAsNotReadyEvenWithoutOverlap() {
        Operation active = operation("op-1", "2026-12-05T10:00:00Z", "2026-12-05T12:00:00Z", OperationStatus.IN_PROGRESS);
        when(operationRepository.findByStadiumIdOrderByStartTimeAsc("stadium-1")).thenReturn(List.of(active));

        var result = stadiumService.verifyOperations("stadium-1");

        assertFalse(result.readyForUse());
        assertEquals(1, result.inProgress());
        assertTrue(result.overlappingOperationIds().isEmpty());
    }

    private Operation operation(String id, String start, String end, OperationStatus status) {
        return Operation.builder().id(id).name("Operation " + id).type(OperationType.TURF_MAINTENANCE)
                .startTime(Instant.parse(start)).endTime(Instant.parse(end))
                .status(status).stadiumId("stadium-1").build();
    }
}
