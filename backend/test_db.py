"""
Simple script to test PostgreSQL database connection
"""
from sqlalchemy import create_engine, text

# Your database URL
DATABASE_URL = "postgresql://postgres:UNJiUdJvgBdfyBUAoNyoEdjPKwPSgLFN@switchyard.proxy.rlwy.net:34890/railway"

print("🔍 Testing database connection...")
print(f"📍 Connecting to: {DATABASE_URL[:30]}...")

try:
    # Create engine
    engine = create_engine(DATABASE_URL)
    
    # Test connection
    with engine.connect() as conn:
        result = conn.execute(text("SELECT version();"))
        version = result.fetchone()[0]
        print("\n✅ SUCCESS! Database is working!")
        print(f"📊 PostgreSQL Version: {version[:50]}...")
        
        # Test creating a simple table
        conn.execute(text("CREATE TABLE IF NOT EXISTS test_table (id SERIAL PRIMARY KEY, name VARCHAR(50));"))
        print("✅ Can create tables!")
        
        # Test inserting data
        conn.execute(text("INSERT INTO test_table (name) VALUES ('test') ON CONFLICT DO NOTHING;"))
        print("✅ Can insert data!")
        
        # Test reading data
        result = conn.execute(text("SELECT COUNT(*) FROM test_table;"))
        count = result.fetchone()[0]
        print(f"✅ Can read data! Found {count} rows")
        
        # Cleanup
        conn.execute(text("DROP TABLE test_table;"))
        print("✅ Can delete tables!")
        
        conn.commit()
        
    print("\n🎉 DATABASE IS FULLY FUNCTIONAL!")
    print("✨ Your database is ready for deployment!")
    
except Exception as e:
    print(f"\n❌ ERROR: {e}")
    print("\n💡 Possible issues:")
    print("   - Database URL might be incorrect")
    print("   - Database might be paused/deleted")
    print("   - Network connection issue")
