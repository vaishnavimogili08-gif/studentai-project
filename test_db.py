from db import get_db_connection

connection = get_db_connection()

if connection:
    print("StudentAI Database Connection Successful!")
    connection.close()
else:
    print("Database Connection Failed!")