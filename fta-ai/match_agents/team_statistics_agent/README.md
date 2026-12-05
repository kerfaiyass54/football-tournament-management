# Team Match Statistics Agent

Consumes referee-recorded messages from `match.events.raw` and aggregates match-level statistics for each team. Tracks goals, own goals, shots, shots on target, saves, fouls, offsides, corners, cards, completed passes, crosses, tackles and possession intervals. MongoDB inbox uniqueness protects against duplicate event processing.

## Run

```bash
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8113
```

Configure `KAFKA_BOOTSTRAP_SERVERS`, `MONGODB_URI` and `MONGODB_DATABASE`.

## API

- `GET /health` — agent health.
- `GET /matches/{match_id}/statistics` — both teams' statistics for one match.
- `GET /teams/{team_id}/statistics` — season-to-date aggregate for a team, including matches represented, event totals, average possession and per-match averages.
