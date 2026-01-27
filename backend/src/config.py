from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str
    frontend_url: str = "http://localhost:5173"
    env: str = "development"
    
    class Config:
        env_file = ".env"

settings = Settings()
