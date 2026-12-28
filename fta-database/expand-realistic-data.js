// Deterministic, relationship-aware football data expansion.
// Safe to rerun: only deterministic IDs are upserted; unrelated records are preserved.
// Run after the base Mongo seed scripts (the Compose mongo-seed service does this).
(() => {
  const NOW = new Date("2026-12-06T00:00:00.000Z");
  const DAY = 24 * 60 * 60 * 1000;
  const id = (prefix, value) => prefix + String(value).padStart(24 - prefix.length, "0");
  const day = value => new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
  const addDays = (value, count) => new Date(value.getTime() + count * DAY);
  const atTime = (value, hour, minute) => new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate(), hour, minute || 0));
  const upsert = (database, collectionName, documents) => {
    if (!database.getCollectionNames().includes(collectionName)) database.createCollection(collectionName);
    const collection = database.getCollection(collectionName);
    print("Upserting " + database.getName() + "." + collectionName + " (" + documents.length + " documents)");
    for (let start = 0; start < documents.length; start += 500) {
      const batch = documents.slice(start, start + 500);
      if (batch.length) {
        try {
          collection.bulkWrite(batch.map(document => ({
            replaceOne: { filter: { _id: document._id }, replacement: document, upsert: true }
          })), { ordered: true });
        } catch (error) {
          print("Bulk upsert failed for " + database.getName() + "." + collectionName + " at offset " + start);
          print(error.stack || error);
          throw error;
        }
      }
    }
  };

  const cities = [
    "Munich","Barcelona","Liverpool","Madrid","Paris","Dortmund","Milan","Lisbon","London","Manchester",
    "Amsterdam","Rotterdam","Brussels","Antwerp","Lyon","Marseille","Turin","Naples","Rome","Florence",
    "Porto","Seville","Valencia","Bilbao","Berlin","Hamburg","Frankfurt","Cologne","Copenhagen","Stockholm",
    "Oslo","Helsinki","Warsaw","Krakow","Prague","Vienna","Zurich","Basel","Geneva","Athens",
    "Istanbul","Ankara","Tunis","Sousse","Rabat","Casablanca","Algiers","Cairo","Dublin","Glasgow"
  ];
  const firstNames = [
    "Noah","Liam","Elias","Milan","Jonas","Marc","Pau","Alex","Hugo","Joao","Oliver","Harry","Lucas","Mateo","Adam",
    "Youssef","Amir","Sami","Karim","Rayan","Leo","Theo","Felix","Julian","David","Daniel","Gabriel","Rafael","Nico","Marco",
    "Enzo","Luca","Matteo","Andre","Tiago","Ibrahim","Omar","Ismael","Benjamin","Arthur","Louis","Ethan","Oscar","Victor","Samuel",
    "Antoine","Diego","Jamal","Moussa","Tariq"
  ];
  const lastNames = [
    "Weber","Fischer","Schneider","Bauer","Hoffmann","Garcia","Martinez","Romero","Costa","Silva","Brown","Wilson","Martin","Muller","Rossi",
    "Ben Youssef","Keller","Dubois","Moreau","Leroy","Fernandez","Lopez","Sanchez","Gomez","Navarro","Ramos","Santos","Pereira","Andersen","Nielsen",
    "Jensen","Berg","Lindberg","Novak","Kowalski","Nowak","Dvorak","Horvat","Popescu","Ionescu","Petrov","Ivanov","Demir","Yilmaz","Aydin",
    "Haddad","Mansour","Trabelsi","Gharbi","Ben Salah"
  ];
  const cityContinents = ["EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","EUROPE","ASIA","ASIA","AFRICA","AFRICA","AFRICA","AFRICA","AFRICA","AFRICA","EUROPE","EUROPE"];
  const nationalities = [
    "German","Spanish","English","French","Portuguese","Italian","Tunisian","Dutch","Belgian","Danish",
    "Swedish","Norwegian","Polish","Czech","Austrian","Swiss","Greek","Turkish","Moroccan","Algerian",
    "Egyptian","Irish","Scottish","Croatian","Serbian"
  ];
  const teamNames = [
    "Bayern Munich","FC Barcelona","Liverpool FC","Real Madrid","Paris Saint-Germain","Borussia Dortmund","Inter Milan","SL Benfica"
  ];
  const stadiumNames = [
    "Allianz Arena","Spotify Camp Nou","Anfield","Santiago Bernabéu","Parc des Princes","Signal Iduna Park","San Siro","Estádio da Luz"
  ];
  const clubWords = ["Athletic","United","Sporting","Racing","Olympique","City","County","Dynamo","Union","Real"];
  const colors = [
    ["#DC052D","#FFFFFF"],["#A50044","#004D98"],["#C8102E","#00B2A9"],["#FFFFFF","#FEBE10"],
    ["#004170","#FFFFFF"],["#FDE100","#1C2C5B"],["#0068A8","#000000"],["#E83030","#FFFFFF"],
    ["#173F8A","#FFFFFF"],["#0B5B3C","#E9D9A5"]
  ];
  const rosterPositions = ["GK","RB","LB","CB","CB","CDM","CM","CAM","LMF","ST","RWF",
    "GK","CB","CB","RB","LB","CDM","CM","CM","CAM","RMF","ST","CF","LWF","SS"];
  const operationTypes = [
    "SAFETY_AUDIT","DRAINAGE_MAINTENANCE","LIGHTING_UPGRADE","FIRE_SAFETY_INSPECTION",
    "GRASS_INSTALLATION","HYBRID_TURF_INSTALLATION","STRUCTURAL_REPAIR","ACCESSIBILITY_UPGRADE",
    "FIFA_COMPLIANCE_AUDIT","ENERGY_EFFICIENCY_AUDIT","FLOODLIGHT_INSTALLATION","IRRIGATION_SYSTEM_INSTALL"
  ];
  const exercises = [
    "Tactical pressing","Strength and conditioning","Passing circuits","Set-piece rehearsal",
    "Recovery and mobility","Finishing drills","Transition patterns","Defensive shape"
  ];

  const teamDb = db.getSiblingDB("team");
  const playerDb = db.getSiblingDB("player");
  const managerDb = db.getSiblingDB("manager");
  const stadiumDb = db.getSiblingDB("stadium");
  const trainDb = db.getSiblingDB("train");
  const supporterDb = db.getSiblingDB("supporter");
  const tournamentDb = db.getSiblingDB("tournament");
  const matchDb = db.getSiblingDB("match");
  const ticketDb = db.getSiblingDB("ticket");

  const teams = [], players = [], contracts = [], transfers = [], managers = [], careers = [];
  const stadiums = [], operations = [], fields = [], trainings = [], locations = [], supporters = [];
  const playerIdsByTeam = new Map(), teamById = new Map(), stadiumByTeam = new Map(), abilityByPlayer = new Map();

  for (let teamIndex = 0; teamIndex < 300; teamIndex++) {
    const n = teamIndex + 1;
    const teamId = id("65", n);
    const city = cities[teamIndex % cities.length];
    const teamName = teamIndex < teamNames.length
      ? teamNames[teamIndex]
      : city + " " + clubWords[teamIndex % clubWords.length] + " " + String(n).padStart(3, "0");
    const managerId = id("69", n);
    const careerId = id("6a", n);
    const stadiumId = id("6b", n);
    const fieldId = id("76", n);
    const builderId = String(n);
    const roster = [];
    const contractIds = [];
    const transferIds = [];
    const teamColors = colors[teamIndex % colors.length];

    const managerName = firstNames[(teamIndex * 7) % firstNames.length] + " " + lastNames[(teamIndex * 11) % lastNames.length] + (teamIndex >= 50 ? " " + String(n).padStart(3, "0") : "");
    managers.push({
      _id: managerId, name: managerName, yearOfBirth: 1965 + (teamIndex % 21),
      nationality: nationalities[teamIndex % nationalities.length], careerStatus: "ACTIVE",
      status: "TAKEN", careerIds: [careerId], teamIds: [teamId]
    });
    careers.push({
      _id: careerId, duration: 2 + (teamIndex % 4), yearStart: 2023 + (teamIndex % 4),
      managerId: managerId, teamId: teamId, renewable: teamIndex % 3 !== 0,
      status: "ACCEPTED", salary: 950000 + (teamIndex % 35) * 125000
    });

    const capacity = [12000,18000,24000,30000,38000,45000,52000,62000,74000,88000][teamIndex % 10];
    const stadiumName = teamIndex < stadiumNames.length
      ? stadiumNames[teamIndex]
      : city + " " + ["Municipal Stadium","Football Park","Olympic Arena","City Ground","Sports Arena"][teamIndex % 5] + " " + String(n).padStart(3, "0");
    stadiums.push({ _id: stadiumId, name: stadiumName, city: city, capacity: capacity, builderId: builderId, teamId: teamId });
    stadiumByTeam.set(teamId, stadiumId);

    fields.push({ _id: fieldId, city: city, builderId: builderId, teamId: teamId });

    const operationDate = addDays(new Date("2026-01-01T00:00:00.000Z"), teamIndex * 2);
    operations.push({
      _id: id("6b1", n),
      name: ["Annual safety certification","Pitch and drainage maintenance","Floodlight inspection","Accessibility and fire-safety review"][teamIndex % 4],
      description: "Scheduled stadium compliance and maintenance programme with documented inspection and sign-off.",
      type: operationTypes[teamIndex % operationTypes.length],
      startTime: atTime(operationDate, 8, 0), endTime: atTime(operationDate, 16, 0),
      status: operationDate < NOW ? "COMPLETED" : "PLANNED", stadiumId: stadiumId
    });

    const trainingDate = addDays(new Date("2026-01-02T00:00:00.000Z"), teamIndex * 2);
    trainings.push({
      _id: id("77", n), date: trainingDate, duration: [60,75,90,105,120][teamIndex % 5],
      exerciseType: exercises[teamIndex % exercises.length], teamId: teamId, fieldId: fieldId,
      status: trainingDate < NOW ? "COMPLETED" : "SCHEDULED",
      completionEventPublished: trainingDate < NOW
    });

    for (let slot = 0; slot < 25; slot++) {
      const playerNumber = teamIndex * 25 + slot + 1;
      const playerId = id("66", playerNumber);
      const contractId = id("67", playerNumber);
      const yearOfBirth = 1990 + ((playerNumber * 7) % 19);
      const age = 2026 - yearOfBirth;
      const ability = 56 + ((playerNumber * 13 + teamIndex * 3) % 39);
      const first = firstNames[(playerNumber - 1) % firstNames.length];
      const last = lastNames[Math.floor((playerNumber - 1) / firstNames.length) % lastNames.length];
      const suffix = Math.floor((playerNumber - 1) / (firstNames.length * lastNames.length));
      const suffixes = [""," II"," III"," IV"];
      const playerName = first + " " + last + (suffix ? (suffixes[suffix] || (" " + (suffix + 1))) : "");
      const isTransferPlayer = slot === 0;
      const transferId = isTransferPlayer ? id("68", n) : null;
      const playerTransferIds = transferId ? [transferId] : [];
      roster.push(playerId);
      contractIds.push(contractId);
      abilityByPlayer.set(playerId, ability);

      players.push({
        _id: playerId, name: playerName, nationality: nationalities[playerNumber % nationalities.length],
        position: rosterPositions[slot], ability: ability, yearOfBirth: yearOfBirth, age: age,
        status: (slot === 24 && teamIndex % 9 === 0) ? "NEW" : "PLAYING",
        marketValue: Math.round((0.7 + ability * 0.82 + Math.max(0, 30 - age) * 0.65) * 100) / 100,
        lineup: slot < 11 ? "LINEUP" : "BENCH", number: slot + 1, teamId: teamId,
        transferIds: playerTransferIds, contractIds: [contractId], renewable: playerNumber % 4 !== 0,
        height: 166 + ((playerNumber * 3) % 34), weight: 65 + ((playerNumber * 5) % 31)
      });

      const contractYear = 2024 + (playerNumber % 3);
      const duration = 36 + (playerNumber % 25);
      contracts.push({
        _id: contractId, durationByMonth: duration, yearStart: contractYear,
        renewable: playerNumber % 4 !== 0, contractType: isTransferPlayer ? "TRANSFER" : "PLAYING",
        contractStatus: "REMAINING", teamId: teamId, playerId: playerId,
        price: Math.round((ability * 450000 + 1500000) / 1000) * 1000,
        salary: 800000 + ability * 42000,
        ...(transferId ? { transferId: transferId } : {})
      });

      if (isTransferPlayer) {
        transfers.push({
          _id: transferId, playerId: playerId, teamId: teamId, contractId: contractId,
          transferDate: new Date(Date.UTC(2024 + (teamIndex % 3), teamIndex % 12, 1 + (teamIndex % 25))),
          transferFee: Math.round((ability * 650000 + 2500000) / 100000) * 100000,
          currency: "EUR", status: "COMPLETED"
        });
      }
    }

    playerIdsByTeam.set(teamId, roster);
    const creationYear = 1890 + (teamIndex % 120);
    const team = {
      _id: teamId, name: teamName, city: city, ranking: n,
      creationDate: new Date(Date.UTC(creationYear, 0, 1)),
      color1: teamColors[0], color2: teamColors[1], status: "CAN_PLAY",
      establishYear: creationYear, budget: 18000000 + (teamIndex % 90) * 9500000,
      stadiumId: stadiumId, playerIds: roster, contractIds: contractIds,
      managerIds: [managerId], careerIds: [careerId], transferIds: [id("68", n)]
    };
    teams.push(team);
    teamById.set(teamId, team);
  }

  for (let i = 0; i < 300; i++) {
    const n = i + 1;
    const city = cities[i % cities.length];
    const locationId = id("73", n);
    locations.push({
      _id: locationId, city: city, number: 1 + (i % 240),
      street: ["Stadium Road","Park Avenue","Sportplatzstraße","Avenida Central","Rue des Sports","Via dello Stadio","Carrer Esportiu","Riverside Way"][i % 8],
      continent: cityContinents[i % cityContinents.length]
    });
    const first = firstNames[(i * 3) % firstNames.length];
    const last = lastNames[(i * 9) % lastNames.length];
    supporters.push({
      _id: id("72", n), name: first + " " + last + (i > 49 ? " " + String(n).padStart(3, "0") : ""),
      age: 18 + (i % 53), nationality: nationalities[(i * 5) % nationalities.length],
      locationId: locationId
    });
  }

  upsert(teamDb, "teams", teams);
  upsert(playerDb, "players", players);
  upsert(playerDb, "contracts", contracts);
  upsert(playerDb, "transferts", transfers);
  upsert(managerDb, "managers", managers);
  upsert(managerDb, "careers", careers);
  upsert(stadiumDb, "stadiums", stadiums);
  upsert(stadiumDb, "operations", operations);
  upsert(trainDb, "fields", fields);
  upsert(trainDb, "trainings", trainings);
  upsert(supporterDb, "locations", locations);
  upsert(supporterDb, "supporters", supporters);

  const tournaments = [], groups = [], groupIncludes = [], matches = [], results = [], participations = [], matchEvents = [];
  const tickets = [], buyings = [];
  let groupCounter = 0, groupIncludeCounter = 0, matchCounter = 0, participationCounter = 0, eventCounter = 0, buyingCounter = 0;
  const tournamentFormats = ["ROUND_ROBIN","GROUPS_AND_KNOCKOUT"];
  const teamStatsByGroup = new Map();

  const addMatch = (tournament, homeTeamId, awayTeamId, matchDate, round, matchType, groupId, matchNumber, knockout) => {
    matchCounter++;
    const matchId = id("6f", matchCounter);
    const homeTeam = teamById.get(homeTeamId);
    const awayTeam = teamById.get(awayTeamId);
    const stadiumId = homeTeam.stadiumId;
    const refereeId = String(((matchCounter * 17) % 300) + 1);
    const kickoffHour = [14,15,17,18,19,20][matchCounter % 6];
    const matchTime = atTime(matchDate, kickoffHour, 0);
    const completed = day(matchDate) < day(NOW);
    const seed = matchCounter * 19 + tournament._id.length * 7;
    let homeGoals = (seed * 7 + 3) % 5;
    let awayGoals = (seed * 11 + 1) % 5;
    if (knockout && homeGoals === awayGoals) homeGoals = (homeGoals + 1) % 5;
    const postponed = !completed && matchCounter % 47 === 0;
    const status = completed ? "COMPLETED" : (postponed ? "POSTPONED" : "SCHEDULED");
    const resultId = completed ? id("70", matchCounter) : null;
    const participationIds = [];
    const matchDoc = {
      _id: matchId, date: day(matchDate), time: matchTime, type: matchType,
      weather: ["Clear","Partly cloudy","Overcast","Light rain"][matchCounter % 4],
      tournamentId: tournament._id, homeTeamId: homeTeamId, awayTeamId: awayTeamId,
      refereeId: refereeId, stadiumId: stadiumId, round: round, matchNumber: matchNumber,
      status: status, resultId: resultId, delayReason: postponed ? "Weather and pitch safety assessment" : null,
      originalDate: postponed ? day(matchDate) : null, originalTime: postponed ? matchTime : null,
      participationIds: participationIds, groupId: groupId
    };

    let resultDoc = null;
    if (completed) {
      resultDoc = {
        _id: resultId, matchId: matchId, tournamentId: tournament._id,
        homeTeamId: homeTeamId, awayTeamId: awayTeamId,
        homeGoals: homeGoals, awayGoals: awayGoals,
        winnerTeamId: homeGoals === awayGoals ? null : (homeGoals > awayGoals ? homeTeamId : awayTeamId)
      };
      const homeRoster = playerIdsByTeam.get(homeTeamId).slice(0, 11);
      const awayRoster = playerIdsByTeam.get(awayTeamId).slice(0, 11);
      const homeScorers = new Array(11).fill(0);
      const awayScorers = new Array(11).fill(0);
      for (let g = 0; g < homeGoals; g++) homeScorers[(seed + g * 3) % 11]++;
      for (let g = 0; g < awayGoals; g++) awayScorers[(seed + g * 5 + 2) % 11]++;
      const addParticipation = (playerId, teamId, slot, goals) => {
        participationCounter++;
        const ability = abilityByPlayer.get(playerId) || 70;
        const rating = Math.min(9.8, Math.round((6.1 + (ability - 55) / 18 + ((seed + slot) % 7) / 10) * 10) / 10);
        const cards = ((seed + slot) % 31 === 0) ? ["YELLOW"] : [];
        const pId = id("71", participationCounter);
        participationIds.push(pId);
        participations.push({
          _id: pId, playerId: playerId, teamId: teamId, refereeId: refereeId, matchId: matchId,
          minutesPlayed: (slot === 10 && seed % 4 === 0) ? 78 : 90,
          rating: rating, cards: cards, goals: goals, assists: goals > 0 && slot % 3 === 0 ? 1 : 0,
          eventVersion: 1, eventPublished: true, updatedAt: matchTime,
          eventPublishedAt: matchTime, predictedRating: null, ratingModelVersion: null, agentCalculatedAt: null
        });
      };
      homeRoster.forEach((playerId, slot) => addParticipation(playerId, homeTeamId, slot, homeScorers[slot]));
      awayRoster.forEach((playerId, slot) => addParticipation(playerId, awayTeamId, slot, awayScorers[slot]));

      let localEventSequence = 0;
      const emitEvent = (type, minute, teamId, playerId, description, metadata) => {
        eventCounter++;
        localEventSequence++;
        const occurredAt = new Date(matchTime.getTime() + minute * 60000);
        matchEvents.push({
          _id: id("78", eventCounter), sequence: localEventSequence, matchId: matchId,
          tournamentId: tournament._id, homeTeamId: homeTeamId, awayTeamId: awayTeamId,
          teamId: teamId || null, playerId: playerId || null, relatedPlayerId: null,
          type: type, period: minute <= 45 ? "FIRST_HALF" : "SECOND_HALF",
          description: description, refereeId: refereeId, decision: null, minute: minute, addedTime: 0,
          occurredAt: occurredAt, metadata: metadata || {}, eventPublished: true, eventPublishedAt: occurredAt
        });
      };
      emitEvent("KICK_OFF", 0, null, null, "The match has kicked off", {});
      for (let g = 0; g < homeGoals; g++) {
        const slot = (seed + g * 3) % 11;
        emitEvent("GOAL", 12 + ((seed + g * 13) % 75), homeTeamId, homeRoster[slot], "Goal scored by " + homeTeam.name, { side: "HOME" });
      }
      for (let g = 0; g < awayGoals; g++) {
        const slot = (seed + g * 5 + 2) % 11;
        emitEvent("GOAL", 15 + ((seed + g * 17) % 72), awayTeamId, awayRoster[slot], "Goal scored by " + awayTeam.name, { side: "AWAY" });
      }
      emitEvent("FULL_TIME", 90, null, null, "The referee has ended the match", { homeGoals: homeGoals, awayGoals: awayGoals });
    } else {
      eventCounter++;
      matchEvents.push({
        _id: id("78", eventCounter), sequence: 1, matchId: matchId,
        tournamentId: tournament._id, homeTeamId: homeTeamId, awayTeamId: awayTeamId,
        teamId: null, playerId: null, relatedPlayerId: null,
        type: postponed ? "MATCH_POSTPONED" : "MATCH_SCHEDULED", period: "PRE_MATCH",
        description: postponed ? "Fixture postponed pending a revised date" : "Official fixture scheduled",
        refereeId: refereeId, decision: null, minute: 0, addedTime: 0, occurredAt: matchTime,
        metadata: { round: round, stadiumId: stadiumId }, eventPublished: true, eventPublishedAt: matchTime
      });
    }
    matches.push(matchDoc);
    if (resultDoc) results.push(resultDoc);

    if (groupId && completed) {
      const groupStats = teamStatsByGroup.get(groupId);
      const home = groupStats.get(homeTeamId);
      const away = groupStats.get(awayTeamId);
      home.played++; away.played++;
      home.goalsFor += homeGoals; home.goalsAgainst += awayGoals;
      away.goalsFor += awayGoals; away.goalsAgainst += homeGoals;
      if (homeGoals > awayGoals) { home.wins++; away.losses++; home.points += 3; }
      else if (awayGoals > homeGoals) { away.wins++; home.losses++; away.points += 3; }
      else { home.draws++; away.draws++; home.points++; away.points++; }
    }

    const ticketId = id("74", matchCounter);
    const ticketPrice = 14 + (matchCounter % 13) * 4 + Math.floor(capacityFor(stadiumId) / 10000);
    const buyCount = completed ? 2 + (matchCounter % 4) : (postponed ? 0 : matchCounter % 3);
    const buyingIds = [];
    for (let k = 0; k < buyCount; k++) {
      buyingCounter++;
      const buyingId = id("75", buyingCounter);
      buyingIds.push(buyingId);
      const purchaseLimit = addDays(day(matchDate), -2 - k * 3);
      const purchaseDate = purchaseLimit < NOW ? purchaseLimit : addDays(day(NOW), -1);
      buyings.push({
        _id: buyingId, date: purchaseDate,
        supporterId: id("72", ((matchCounter * 7 + k * 13) % 300) + 1), ticketId: ticketId
      });
    }
    tickets.push({
      _id: ticketId, price: ticketPrice, quantity: capacityFor(stadiumId),
      soldQuantity: buyCount, matchId: matchId, buyingIds: buyingIds
    });
    return { match: matchDoc, result: resultDoc };
  };

  const capacityFor = stadiumId => {
    const index = Number(stadiumId.slice(-22)) - 1;
    return [12000,18000,24000,30000,38000,45000,52000,62000,74000,88000][((index % 300) + 300) % 10];
  };

  for (let tournamentIndex = 0; tournamentIndex < 300; tournamentIndex++) {
    const n = tournamentIndex + 1;
    const format = tournamentIndex % 2 === 0 ? "ROUND_ROBIN" : "GROUPS_AND_KNOCKOUT";
    const teamCount = format === "ROUND_ROBIN" ? 4 : 8;
    const teamStart = (tournamentIndex * 7) % 300;
    const tournamentTeamIds = [];
    for (let j = 0; j < teamCount; j++) tournamentTeamIds.push(id("65", ((teamStart + j) % 300) + 1));
    const startDate = addDays(new Date("2024-01-01T00:00:00.000Z"), tournamentIndex * 4);
    const endDate = addDays(startDate, 28);
    const status = endDate < NOW ? "COMPLETED" :
      (startDate <= NOW ? "IN_PROGRESS" :
        (startDate.getTime() - NOW.getTime() <= 45 * DAY ? "REGISTRATION" : "DRAFT"));
    const tournamentId = id("6c", n);
    const tournament = {
      _id: tournamentId, name: cities[tournamentIndex % cities.length] + " " +
        (format === "ROUND_ROBIN" ? "Regional League" : "Champions Cup") + " " + String(2024 + Math.floor(tournamentIndex * 4 / 365)),
      type: format === "ROUND_ROBIN" ? "LEAGUE" : "CUP", format: format,
      nbrTeams: teamCount, dateStart: day(startDate), dateEnd: day(endDate),
      organizerId: (tournamentIndex % 300) + 1,
      regulations: "Three points for a win, one for a draw and zero for a loss. Tie-breakers: goal difference, goals scored, head-to-head record, then fair-play points. Matches follow IFAB Laws of the Game; squads must be registered before kick-off.",
      teamIds: tournamentTeamIds, groupIds: [], status: status
    };
    const groupsForTournament = [];
    const groupTeamSets = format === "ROUND_ROBIN"
      ? [tournamentTeamIds]
      : [tournamentTeamIds.slice(0, 4), tournamentTeamIds.slice(4, 8)];

    groupTeamSets.forEach((groupTeams, groupIndex) => {
      groupCounter++;
      const groupId = id("6d", groupCounter);
      const includeIds = [];
      const stats = new Map();
      groupTeams.forEach(teamId => stats.set(teamId, {
        played: 0, points: 0, ranking: 0, goalsFor: 0, goalsAgainst: 0, wins: 0, draws: 0, losses: 0
      }));
      teamStatsByGroup.set(groupId, stats);
      groups.push({ _id: groupId, nbrTeams: groupTeams.length, groupIncludeIds: includeIds, tournamentId: tournamentId, name: format === "ROUND_ROBIN" ? "League Table" : "Group " + (groupIndex === 0 ? "A" : "B") });
      groupsForTournament.push({ id: groupId, teams: groupTeams, stats: stats, includeIds: includeIds });
      tournament.groupIds.push(groupId);
    });

    let localMatchNumber = 0;
    const groupMatchOffsets = [2,5,8,11,14,17];
    groupsForTournament.forEach((group, groupIndex) => {
      const pairs = [];
      for (let a = 0; a < group.teams.length; a++) {
        for (let b = a + 1; b < group.teams.length; b++) pairs.push([group.teams[a], group.teams[b]]);
      }
      pairs.forEach((pair, pairIndex) => {
        localMatchNumber++;
        const home = pairIndex % 2 === 0 ? pair[0] : pair[1];
        const away = pairIndex % 2 === 0 ? pair[1] : pair[0];
        const offset = groupMatchOffsets[pairIndex] + groupIndex;
        addMatch(tournament, home, away, addDays(startDate, offset),
          (format === "ROUND_ROBIN" ? "Round " : "Group " + (groupIndex === 0 ? "A" : "B") + " · Round ") + (pairIndex + 1),
          "GROUP_STAGE", group.id, localMatchNumber, false);
      });
    });

    if (format === "GROUPS_AND_KNOCKOUT") {
      const ranked = groupsForTournament.map(group => Array.from(group.stats.entries()).sort((a, b) =>
        (b[1].points - a[1].points) ||
        ((b[1].goalsFor - b[1].goalsAgainst) - (a[1].goalsFor - a[1].goalsAgainst)) ||
        (b[1].goalsFor - a[1].goalsFor) ||
        a[0].localeCompare(b[0])
      ).map(entry => entry[0]));
      const semiOne = addMatch(tournament, ranked[0][0], ranked[1][1], addDays(startDate, 20), "Semi-final 1", "SEMI_FINAL", null, ++localMatchNumber, true);
      const semiTwo = addMatch(tournament, ranked[1][0], ranked[0][1], addDays(startDate, 20), "Semi-final 2", "SEMI_FINAL", null, ++localMatchNumber, true);
      const predictedWinner = (match, home, away) => {
        if (match.result && match.result.winnerTeamId) return match.result.winnerTeamId;
        return home.localeCompare(away) <= 0 ? home : away;
      };
      const winnerOne = predictedWinner(semiOne, ranked[0][0], ranked[1][1]);
      const winnerTwo = predictedWinner(semiTwo, ranked[1][0], ranked[0][1]);
      const loserOne = winnerOne === ranked[0][0] ? ranked[1][1] : ranked[0][0];
      const loserTwo = winnerTwo === ranked[1][0] ? ranked[0][1] : ranked[1][0];
      addMatch(tournament, loserOne, loserTwo, addDays(startDate, 24), "Third-place match", "THIRD_PLACE", null, ++localMatchNumber, true);
      addMatch(tournament, winnerOne, winnerTwo, addDays(startDate, 27), "Final", "FINAL", null, ++localMatchNumber, true);
    }

    groupsForTournament.forEach(group => {
      const ranked = Array.from(group.stats.entries()).sort((a, b) =>
        (b[1].points - a[1].points) ||
        ((b[1].goalsFor - b[1].goalsAgainst) - (a[1].goalsFor - a[1].goalsAgainst)) ||
        (b[1].goalsFor - a[1].goalsFor) ||
        a[0].localeCompare(b[0])
      );
      ranked.forEach((entry, rankIndex) => {
        groupIncludeCounter++;
        const stats = entry[1];
        const includeId = id("6e", groupIncludeCounter);
        group.includeIds.push(includeId);
        groupIncludes.push({
          _id: includeId, points: stats.points, ranking: rankIndex + 1,
          goalsFor: stats.goalsFor, goalsAgainst: stats.goalsAgainst,
          wins: stats.wins, draws: stats.draws, losses: stats.losses,
          groupId: group.id, teamId: entry[0]
        });
      });
    });

    tournaments.push(tournament);
  }

  // Group documents were built before their inclusion arrays were filled; replace them with final references.
  groups.forEach(group => {
    const matching = groupIncludes.filter(item => item.groupId === group._id);
    group.groupIncludeIds = matching.map(item => item._id);
  });

  upsert(tournamentDb, "tournaments", tournaments);
  upsert(tournamentDb, "groups", groups);
  upsert(tournamentDb, "group_inclusions", groupIncludes);
  upsert(matchDb, "matches", matches);
  upsert(matchDb, "results", results);
  upsert(matchDb, "participations", participations);
  upsert(matchDb, "match_events", matchEvents);
  upsert(ticketDb, "tickets", tickets);
  upsert(ticketDb, "buyings", buyings);

  // Indexes support the most common roster, schedule, standings and event queries.
  teamDb.teams.createIndex({ name: 1 }, { unique: true });
  teamDb.teams.createIndex({ stadiumId: 1 });
  teamDb.teams.createIndex({ playerIds: 1 });
  teamDb.teams.createIndex({ managerIds: 1 });
  playerDb.players.createIndex({ teamId: 1 });
  playerDb.contracts.createIndex({ playerId: 1 });
  playerDb.transferts.createIndex({ playerId: 1 });
  managerDb.managers.createIndex({ teamIds: 1 });
  stadiumDb.stadiums.createIndex({ name: 1 }, { unique: true });
  stadiumDb.operations.createIndex({ stadiumId: 1, startTime: 1 });
  trainDb.trainings.createIndex({ teamId: 1, date: 1 });
  supporterDb.supporters.createIndex({ locationId: 1 });
  tournamentDb.tournaments.createIndex({ dateStart: 1, status: 1 });
  tournamentDb.groups.createIndex({ tournamentId: 1 });
  tournamentDb.group_inclusions.createIndex({ groupId: 1, ranking: 1 });
  matchDb.matches.createIndex({ date: 1, time: 1 });
  matchDb.matches.createIndex({ tournamentId: 1, matchNumber: 1 });
  matchDb.matches.createIndex({ homeTeamId: 1, date: 1 });
  matchDb.matches.createIndex({ awayTeamId: 1, date: 1 });
  matchDb.matches.createIndex({ refereeId: 1, date: 1 });
  matchDb.results.createIndex({ matchId: 1 }, { unique: true });
  matchDb.participations.createIndex({ matchId: 1 });
  matchDb.participations.createIndex({ playerId: 1 });
  matchDb.match_events.createIndex({ matchId: 1, sequence: 1 });
  ticketDb.tickets.createIndex({ matchId: 1 });
  ticketDb.buyings.createIndex({ supporterId: 1, date: -1 });

  print("Validation: loading collections");
  const teamRows = teamDb.teams.find().toArray();
  const playerRows = playerDb.players.find().toArray();
  const managerRows = managerDb.managers.find().toArray();
  const careerRows = managerDb.careers.find().toArray();
  const contractRows = playerDb.contracts.find().toArray();
  const transferRows = playerDb.transferts.find().toArray();
  const stadiumRows = stadiumDb.stadiums.find().toArray();
  const operationRows = stadiumDb.operations.find().toArray();
  const fieldRows = trainDb.fields.find().toArray();
  const trainingRows = trainDb.trainings.find().toArray();
  const locationRows = supporterDb.locations.find().toArray();
  const supporterRows = supporterDb.supporters.find().toArray();
  const tournamentRows = tournamentDb.tournaments.find().toArray();
  const groupRows = tournamentDb.groups.find().toArray();
  const inclusionRows = tournamentDb.group_inclusions.find().toArray();
  const matchRows = matchDb.matches.find().toArray();
  const resultRows = matchDb.results.find().toArray();
  const participationRows = matchDb.participations.find().toArray();
  const eventRows = matchDb.match_events.find().toArray();
  const ticketRows = ticketDb.tickets.find().toArray();
  const buyingRows = ticketDb.buyings.find().toArray();
  print("Validation: loaded " + teamRows.length + " teams, " + playerRows.length + " players and " + matchRows.length + " matches");
  const setOf = rows => new Set(rows.map(row => row._id));
  const playerSet = setOf(playerRows), managerSet = setOf(managerRows), careerSet = setOf(careerRows);
  const contractSet = setOf(contractRows), transferSet = setOf(transferRows);
  const stadiumSet = setOf(stadiumRows), operationSet = setOf(operationRows);
  const fieldSet = setOf(fieldRows), locationSet = setOf(locationRows);
  const supporterSet = setOf(supporterRows), tournamentSet = setOf(tournamentRows);
  const groupSet = setOf(groupRows), inclusionSet = setOf(inclusionRows);
  const matchSet = setOf(matchRows), resultSet = setOf(resultRows);
  const ticketSet = setOf(ticketRows), buyingSet = setOf(buyingRows);
  const teamSet = setOf(teamRows);
  const tournamentById = new Map(tournamentRows.map(row => [row._id, row]));
  const matchById = new Map(matchRows.map(row => [row._id, row]));
  const playerById = new Map(playerRows.map(row => [row._id, row]));
  const managerById = new Map(managerRows.map(row => [row._id, row]));
  const contractById = new Map(contractRows.map(row => [row._id, row]));
  const stadiumById = new Map(stadiumRows.map(row => [row._id, row]));
  const fieldById = new Map(fieldRows.map(row => [row._id, row]));
  const groupById = new Map(groupRows.map(row => [row._id, row]));
  const ticketById = new Map(ticketRows.map(row => [row._id, row]));
  const resultById = new Map(resultRows.map(row => [row._id, row]));
  print("Validation: built relationship lookup sets");
  const invalidRosters = teamRows.filter(team =>
    (team.playerIds || []).length < 22 || (team.playerIds || []).length > 30 ||
    (team.managerIds || []).length !== 1 || (team.careerIds || []).length !== 1 ||
    (team.contractIds || []).length !== (team.playerIds || []).length ||
    (team.transferIds || []).length !== 1 ||
    !stadiumSet.has(team.stadiumId) || !managerSet.has(team.managerIds[0]) ||
    !careerSet.has(team.careerIds[0]) || !transferSet.has(team.transferIds[0]) ||
    (team.playerIds || []).some(playerId => !playerSet.has(playerId)) ||
    (team.contractIds || []).some(contractId => !contractSet.has(contractId)));
  print("Validation: roster relationships " + invalidRosters.length);
  const invalidPlayers = playerRows.filter(player =>
    !teamSet.has(player.teamId) ||
    (player.contractIds || []).length !== 1 ||
    (player.contractIds || []).some(contractId => {
      const contract = contractById.get(contractId);
      return !contract || contract.playerId !== player._id || contract.teamId !== player.teamId;
    }) ||
    (player.transferIds || []).some(transferId => !transferSet.has(transferId)));
  print("Validation: player relationships " + invalidPlayers.length);
  const invalidManagers = managerRows.filter(manager =>
    (manager.teamIds || []).length !== 1 ||
    !(manager.teamIds || []).every(teamId => teamSet.has(teamId)) ||
    !(manager.careerIds || []).every(careerId => careerSet.has(careerId)));
  print("Validation: manager relationships " + invalidManagers.length);
  const invalidCareers = careerRows.filter(career =>
    !managerSet.has(career.managerId) || !teamSet.has(career.teamId) ||
    !(managerById.get(career.managerId)?.teamIds || []).includes(career.teamId));
  print("Validation: career relationships " + invalidCareers.length);
  const invalidContracts = contractRows.filter(contract =>
    !playerSet.has(contract.playerId) || !teamSet.has(contract.teamId) ||
    !(playerById.get(contract.playerId)?.contractIds || []).includes(contract._id) ||
    playerById.get(contract.playerId)?.teamId !== contract.teamId);
  print("Validation: contract relationships " + invalidContracts.length);
  const invalidTransfers = transferRows.filter(transfer =>
    !playerSet.has(transfer.playerId) || !teamSet.has(transfer.teamId) ||
    !contractSet.has(transfer.contractId) ||
    !(playerById.get(transfer.playerId)?.transferIds || []).includes(transfer._id) ||
    playerById.get(transfer.playerId)?.teamId !== transfer.teamId);
  print("Validation: transfer relationships " + invalidTransfers.length);
  const invalidStadiums = stadiumRows.filter(stadium =>
    teamById.get(stadium.teamId)?.stadiumId !== stadium._id ||
    !Number.isInteger(Number(stadium.builderId)) || Number(stadium.builderId) < 1 || Number(stadium.builderId) > 300);
  print("Validation: stadium relationships " + invalidStadiums.length);
  const invalidOperations = operationRows.filter(operation =>
    !stadiumSet.has(operation.stadiumId) ||
    !(operation.startTime instanceof Date) || !(operation.endTime instanceof Date) ||
    operation.endTime <= operation.startTime);
  print("Validation: operation relationships " + invalidOperations.length);
  const invalidFields = fieldRows.filter(field =>
    !teamSet.has(field.teamId) ||
    !Number.isInteger(Number(field.builderId)) || Number(field.builderId) < 1 || Number(field.builderId) > 300);
  print("Validation: field relationships " + invalidFields.length);
  const invalidTrainings = trainingRows.filter(training =>
    !teamSet.has(training.teamId) || !fieldSet.has(training.fieldId) ||
    fieldById.get(training.fieldId)?.teamId !== training.teamId);
  print("Validation: training relationships " + invalidTrainings.length);
  const invalidSupporters = supporterRows.filter(supporter => !locationSet.has(supporter.locationId));
  print("Validation: supporter relationships " + invalidSupporters.length);
  const invalidTournaments = tournamentRows.filter(tournament =>
    tournament.nbrTeams !== (tournament.teamIds || []).length ||
    new Set(tournament.teamIds || []).size !== (tournament.teamIds || []).length ||
    (tournament.teamIds || []).some(teamId => !teamSet.has(teamId)) ||
    (tournament.groupIds || []).some(groupId => !groupSet.has(groupId)));
  print("Validation: tournament relationships " + invalidTournaments.length);
  const invalidGroups = groupRows.filter(group =>
    (group.groupIncludeIds || []).length !== group.nbrTeams ||
    (group.groupIncludeIds || []).some(includeId => !inclusionSet.has(includeId)) ||
    !(tournamentById.get(group.tournamentId)?.groupIds || []).includes(group._id));
  print("Validation: group relationships " + invalidGroups.length);
  const invalidInclusions = [];
  for (const item of inclusionRows) {
    if (!item) {
      invalidInclusions.push("null-inclusion");
      continue;
    }
    const group = groupById.get(item.groupId);
    if (!group || !teamSet.has(item.teamId)) {
      invalidInclusions.push(item._id);
      continue;
    }
    const tournament = tournamentById.get(group.tournamentId);
    if (!tournament || !Array.isArray(tournament.teamIds) || !tournament.teamIds.includes(item.teamId)) {
      invalidInclusions.push(item._id);
    }
  }
  print("Validation: group inclusion relationships " + invalidInclusions.length);
  const invalidMatches = matchRows.filter(match => {
    const tournament = tournamentById.get(match.tournamentId);
    return !tournament || !teamSet.has(match.homeTeamId) || !teamSet.has(match.awayTeamId) ||
      match.homeTeamId === match.awayTeamId ||
      stadiumById.get(match.stadiumId)?.teamId !== match.homeTeamId ||
      !Number.isInteger(Number(match.refereeId)) || Number(match.refereeId) < 1 || Number(match.refereeId) > 300 ||
      (match.groupId && groupById.get(match.groupId)?.tournamentId !== match.tournamentId) ||
      (match.resultId && !resultSet.has(match.resultId)) ||
      (match.status === "COMPLETED" && !match.resultId) ||
      (match.resultId && resultSet.has(match.resultId) && resultById.get(match.resultId)?.matchId !== match._id) ||
      !tournament.teamIds.includes(match.homeTeamId) || !tournament.teamIds.includes(match.awayTeamId);
  });
  print("Validation: match relationships " + invalidMatches.length);
  const invalidResults = resultRows.filter(result => {
    const match = matchById.get(result.matchId);
    return !match || match.resultId !== result._id ||
      result.homeTeamId !== match.homeTeamId || result.awayTeamId !== match.awayTeamId;
  });
  print("Validation: result relationships " + invalidResults.length);
  const invalidParticipations = participationRows.filter(item =>
    !matchSet.has(item.matchId) || !playerSet.has(item.playerId) || !teamSet.has(item.teamId) ||
    playerById.get(item.playerId)?.teamId !== item.teamId ||
    ![matchById.get(item.matchId)?.homeTeamId, matchById.get(item.matchId)?.awayTeamId].includes(item.teamId));
  print("Validation: participation relationships " + invalidParticipations.length);
  const invalidEvents = eventRows.filter(event =>
    !matchSet.has(event.matchId) ||
    (event.teamId && !teamRows.some(team => team._id === event.teamId)) ||
    (event.playerId && !playerSet.has(event.playerId)));
  print("Validation: event relationships " + invalidEvents.length);
  const invalidTickets = ticketRows.filter(ticket =>
    !matchSet.has(ticket.matchId) || ticket.soldQuantity !== (ticket.buyingIds || []).length ||
    ticket.soldQuantity > ticket.quantity ||
    (ticket.buyingIds || []).some(buyingId => !buyingSet.has(buyingId)));
  print("Validation: ticket relationships " + invalidTickets.length);
  const invalidBuyings = buyingRows.filter(buying =>
    !ticketSet.has(buying.ticketId) || !supporterSet.has(buying.supporterId) ||
    !(ticketById.get(buying.ticketId)?.buyingIds || []).includes(buying._id));
  print("Validation: buying relationships " + invalidBuyings.length);
  const checks = {
    teams: teamRows.length, players: playerRows.length, managers: managerRows.length,
    careers: careerRows.length, contracts: contractRows.length, transfers: transferRows.length,
    stadiums: stadiumRows.length, operations: operationRows.length, fields: fieldRows.length,
    trainings: trainingRows.length, locations: locationRows.length, supporters: supporterRows.length,
    tournaments: tournamentRows.length, groups: groupRows.length, groupInclusions: inclusionRows.length,
    matches: matchRows.length, results: resultRows.length, participations: participationRows.length,
    matchEvents: eventRows.length, tickets: ticketRows.length, buyings: buyingRows.length
  };
  print("Validation: row counts collected");
  const underfilled = Object.entries(checks).filter(([name, count]) => count < 300);
  const invalidLinks = [
    invalidRosters, invalidPlayers, invalidManagers, invalidCareers, invalidContracts, invalidTransfers,
    invalidStadiums, invalidOperations, invalidFields, invalidTrainings, invalidSupporters,
    invalidTournaments, invalidGroups, invalidInclusions, invalidMatches, invalidResults,
    invalidParticipations, invalidEvents, invalidTickets, invalidBuyings
  ].reduce((total, rows) => total + rows.length, 0);
  if (underfilled.length || invalidLinks) {
    throw new Error("Seed validation failed. Underfilled=" + JSON.stringify(underfilled) +
      "; invalid relationship counts=" + JSON.stringify({
        rosters: invalidRosters.length, players: invalidPlayers.length, managers: invalidManagers.length,
        careers: invalidCareers.length, contracts: invalidContracts.length, transfers: invalidTransfers.length,
        stadiums: invalidStadiums.length, operations: invalidOperations.length, fields: invalidFields.length,
        trainings: invalidTrainings.length, supporters: invalidSupporters.length, tournaments: invalidTournaments.length,
        groups: invalidGroups.length, inclusions: invalidInclusions.length, matches: invalidMatches.length,
        results: invalidResults.length, participations: invalidParticipations.length, events: invalidEvents.length,
        tickets: invalidTickets.length, buyings: invalidBuyings.length
      }));
  }
  print("Validated relational football seed: " + JSON.stringify(checks));
})();
