package com.kerfaiyassine.team.dto;

import java.time.LocalDate;
import java.util.Map;

public record TeamTrainingStatisticsResponse(
        int totalSessions,
        int upcomingSessions,
        int completedSessions,
        int sessionsLast30Days,
        int sessionsThisMonth,
        int totalMinutes,
        double totalHours,
        int averageDurationMinutes,
        int completionRate,
        LocalDate nextSessionDate,
        Map<String, Long> exerciseTypeDistribution,
        Map<String, Long> fieldUsage
) {}
