# Match Event Multi-Agent Pipeline

All three Python agents subscribe independently to the canonical `match.events.raw` Kafka topic with separate consumer groups. Kafka records are keyed by `matchId` to preserve per-match ordering. The event-analysis agent additionally publishes enriched descriptions to `match.events.enriched`. The player-rating and team-statistics agents never wait for the event-analysis agent and therefore cannot block one another. Configure each service's Kafka and MongoDB environment variables as described in its local README.

The Match service is the source of truth for event sequence, match/team/tournament IDs and referee decisions. Agents analyze confirmed events only; they do not issue penalties, cards, or other referee decisions.
