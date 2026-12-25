import os
import sys
from dotenv import load_dotenv
from sqlalchemy import create_engine, inspect

# Add current directory to path so we can import app
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

load_dotenv()
db_url = os.getenv("DATABASE_URL")
output_file = "db_schema_output.txt"

with open(output_file, "w", encoding="utf-8") as f:
    f.write("=== DETAILED DATABASE SCHEMA INSPECTION ===\n")
    if not db_url:
        f.write("Error: DATABASE_URL not found in .env\n")
        sys.exit(1)
        
    try:
        engine = create_engine(db_url)
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        f.write(f"Tables in database: {tables}\n\n")
        
        for table in tables:
            f.write(f"=========================================\n")
            f.write(f"Table: {table}\n")
            f.write(f"=========================================\n")
            
            # Columns
            columns = inspector.get_columns(table)
            f.write("Columns:\n")
            for col in columns:
                f.write(f"  - {col['name']}: Type={col['type']}, Nullable={col['nullable']}, Default={col.get('default')}\n")
            
            # PK
            pk = inspector.get_pk_constraint(table)
            f.write(f"\nPrimary Key:\n  {pk}\n")
            
            # FK
            fks = inspector.get_foreign_keys(table)
            f.write(f"\nForeign Keys:\n")
            for fk in fks:
                f.write(f"  - Referred Table: {fk['referred_table']}, Referred Columns: {fk['referred_columns']}, Constrained Columns: {fk['constrained_columns']}\n")
            
            # Indexes
            indexes = inspector.get_indexes(table)
            f.write(f"\nIndexes:\n")
            for idx in indexes:
                f.write(f"  - Name: {idx['name']}, Unique: {idx['unique']}, Column Names: {idx['column_names']}\n")
            f.write("\n")
            
        print("Detailed inspection completed. Output written to db_schema_output.txt")
    except Exception as e:
        import traceback
        f.write(f"An error occurred: {str(e)}\n")
        traceback.print_exc(file=f)
        print(f"Error: {str(e)}")
