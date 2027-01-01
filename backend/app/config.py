from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    openai_api_key: str = ""
    app_access_key: str = ""
    image_provider: str = "openai"
    cloudflare_account_id: str = ""
    cloudflare_api_token: str = ""
    image_model: str = "gpt-image-2.6-flare"
    cors_origins: str = "http://localhost:5173"


settings = Settings()
