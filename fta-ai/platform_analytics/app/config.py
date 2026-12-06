from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Football Tournament Platform Analytics"
    api_prefix: str = "/api/v1"
    request_timeout_seconds: float = 4.0
    allowed_origins: str = "http://localhost:4200"
    users_service_url: str | None = None
    builder_service_url: str | None = None
    team_service_url: str | None = None
    player_service_url: str | None = None
    organizer_service_url: str | None = None
    referee_service_url: str | None = None
    manager_service_url: str | None = None
    supporter_service_url: str | None = None
    location_service_url: str | None = None
    tournament_service_url: str | None = None
    match_service_url: str | None = None
    stadium_service_url: str | None = None
    admin_bearer_token: str | None = None

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()
