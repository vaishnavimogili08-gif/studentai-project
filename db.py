import os

import mysql.connector
from dotenv import load_dotenv

load_dotenv()

def get_db_connection():
    user = os.getenv("DB_USER")
    password = os.getenv("DB_PASSWORD")

    if not user or not password:
        print("MySQL not configured: set DB_USER and DB_PASSWORD in the environment or .env.")
        return None

    try:
        connection = mysql.connector.connect(
            host=os.getenv("DB_HOST", "localhost"),
            user=user,
            password=password,
            database=os.getenv("DB_NAME", "studentai_db")
        )

        if connection.is_connected():
            print("MySQL Connected Successfully!")

        return connection

    except mysql.connector.Error as error:
        print("MySQL Connection Error:", error)
        return None