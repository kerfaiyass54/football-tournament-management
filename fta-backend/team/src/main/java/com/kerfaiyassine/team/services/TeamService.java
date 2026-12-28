package com.kerfaiyassine.team.services;

import com.kerfaiyassine.team.dto.*;
import com.kerfaiyassine.team.entities.Team;
import com.kerfaiyassine.team.events.RoleProfileEventPublisher;
import com.kerfaiyassine.team.enums.TeamStatus;
import com.kerfaiyassine.team.repositories.TeamRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class TeamService {
    private final TeamRepository teamRepository;
    private final MongoTemplate mongoTemplate;
    private final RoleProfileEventPublisher roleProfileEvents;

    public TeamDTO mapToDTO(Team team) {
        return TeamDTO.builder()
                .id(team.getId())
                .name(team.getName())
                .city(team.getCity())
                .ranking(team.getRanking())
                .creationDate(team.getCreationDate())
                .color1(team.getColor1())
                .color2(team.getColor2())
                .status(team.getStatus())
                .establishYear(team.getEstablishYear())
                .budget(team.getBudget())
                .stadiumId(team.getStadiumId())
                .playerIds(team.getPlayerIds())
                .contractIds(team.getContractIds())
                .managerIds(team.getManagerIds())
                .careerIds(team.getCareerIds())
                .transferIds(team.getTransferIds())
                .build();
    }

    private Team requireTeam(String id) {
        return teamRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Team not found"));
    }

    public TeamDTO create(TeamCreationDTO request) {
        Team team = Team.builder()
                .name(request.getName())
                .city(request.getCity())
                .establishYear(request.getEstablishYear())
                .creationDate(LocalDate.now())
                .ranking(0)
                .color1(request.getColor1())
                .color2(request.getColor2())
                .status(TeamStatus.CAN_PLAY)
                .budget(request.getBudget())
                .build();
        Team saved = teamRepository.save(team);
        roleProfileEvents.publish(saved.getId(), saved.getName());
        return mapToDTO(saved);
    }

    public TeamDTO get(String id) {
        return mapToDTO(requireTeam(id));
    }

    public TeamDTO update(String id, TeamCreationDTO request) {
        Team team = requireTeam(id);
        team.setName(request.getName());
        team.setCity(request.getCity());
        team.setEstablishYear(request.getEstablishYear());
        team.setColor1(request.getColor1());
        team.setColor2(request.getColor2());
        team.setBudget(request.getBudget());
        Team saved = teamRepository.save(team);
        roleProfileEvents.publish(saved.getId(), saved.getName());
        return mapToDTO(saved);
    }

    public Page<TeamDTO> getAll(int page, int size, Sort sort) {
        return teamRepository.findAll(PageRequest.of(page, size, sort)).map(this::mapToDTO);
    }

    public Page<TeamDTO> search(String city, Integer year, TeamStatus status, Pageable pageable) {
        Query query = new Query();
        List<Criteria> filters = new java.util.ArrayList<>();
        if (city != null && !city.isBlank())
            filters.add(Criteria.where("city").regex("^" + java.util.regex.Pattern.quote(city.trim()) + "$", "i"));
        if (year != null) filters.add(Criteria.where("establishYear").is(year));
        if (status != null) filters.add(Criteria.where("status").is(status));
        if (!filters.isEmpty()) query.addCriteria(new Criteria().andOperator(filters.toArray(Criteria[]::new)));
        long total = mongoTemplate.count(query, Team.class);
        query.with(pageable);
        return new PageImpl<>(
                mongoTemplate.find(query, Team.class).stream()
                        .map(this::mapToDTO)
                        .toList(),
                pageable,
                total);
    }

    public Page<TeamRanking> ranking(int page, int size) {
        return teamRepository
                .findAll(PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "ranking")))
                .map(team -> new TeamRanking(team.getName(), team.getEstablishYear(), team.getRanking()));
    }

    public void changeStatus(String id, TeamStatus status) {
        Team team = requireTeam(id);
        team.setStatus(status);
        teamRepository.save(team);
    }

    public void updateBudget(String id, BigDecimal budget) {
        if (budget == null || budget.signum() < 0)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Budget cannot be negative");
        Team team = requireTeam(id);
        team.setBudget(budget);
        teamRepository.save(team);
    }

    public BigDecimal debitBudget(String id, BigDecimal amount) {
        if (amount == null || amount.signum() <= 0)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debit amount must be positive");
        Team updated = mongoTemplate.findAndModify(
                Query.query(Criteria.where("_id").is(id).and("budget").gte(amount)),
                new Update().inc("budget", amount.negate()),
                FindAndModifyOptions.options().returnNew(true), Team.class);
        if (updated == null) {
            requireTeam(id);
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Insufficient team budget");
        }
        return updated.getBudget();
    }

    public void addManagerCareer(String teamId, String managerId, String careerId) {
        Team team = requireTeam(teamId);
        if (team.getManagerIds() == null) team.setManagerIds(new java.util.ArrayList<>());
        if (team.getCareerIds() == null) team.setCareerIds(new java.util.ArrayList<>());
        if (!team.getManagerIds().contains(managerId)) team.getManagerIds().add(managerId);
        if (!team.getCareerIds().contains(careerId)) team.getCareerIds().add(careerId);
        teamRepository.save(team);
    }

    public void removeManager(String teamId, String managerId) {
        Team team = requireTeam(teamId);
        if (team.getManagerIds() != null && team.getManagerIds().remove(managerId))
            teamRepository.save(team);
    }

    public TeamStatistics statistics(String id) {
        Team team = requireTeam(id);
        return new TeamStatistics(
                team.getId(),
                size(team.getPlayerIds()),
                size(team.getManagerIds()),
                size(team.getContractIds()),
                size(team.getTransferIds()),
                size(team.getCareerIds()),
                team.getStadiumId(),
                team.getRanking(),
                team.getBudget());
    }

    public void delete(String id) {
        Team team = requireTeam(id);
        if (size(team.getPlayerIds()) > 0
                || size(team.getManagerIds()) > 0
                || size(team.getContractIds()) > 0
                || size(team.getCareerIds()) > 0
                || size(team.getTransferIds()) > 0
                || team.getStadiumId() != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Unlink players, managers and stadium before deleting the team");
        }
        teamRepository.delete(team);
    }

    private int size(List<String> values) {
        return values == null ? 0 : values.size();
    }
}
