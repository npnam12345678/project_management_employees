import psycopg
from psycopg import sql

# Connect to default 'postgres' db first
conn_str = "postgresql://postgres:admin@localhost:5433/postgres"
target_db = "project_management_employees"

try:
    with psycopg.connect(conn_str, autocommit=True) as conn:
        with conn.cursor() as cur:
            # Check if database exists
            cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (target_db,))
            exists = cur.fetchone()
            if not exists:
                cur.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(target_db)))
                print(f"✅ Successfully created database: {target_db}")
            else:
                print(f"ℹ️ Database '{target_db}' already exists.")
except Exception as e:
    print(f"❌ Error creating database: {e}")
