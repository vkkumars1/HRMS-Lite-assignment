from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str
    frontend_url: str = "https://hrms-lite-assignment-bay.vercel.app"
    env: str = "development"
    
    class Config:
        env_file = ".env"

settings = Settings()
