from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from config import settings

try:
    engine = create_engine(settings.database_url)
    # Test connection
    with engine.connect() as connection:
        pass
    print(f"✅ Connected to primary database: {settings.database_url}")
except Exception as e:
    print(f"⚠️ Primary database connection failed: {e}")
    print("🔄 Switching to temporary local storage (SQLite)...")
    fallback_url = "sqlite:///./temporary_store.db"
    engine = create_engine(
        fallback_url, 
        connect_args={"check_same_thread": False}
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
