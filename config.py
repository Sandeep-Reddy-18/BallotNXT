# config.py

import os
from dotenv import load_dotenv
from urllib.parse import quote_plus
from datetime import timedelta

load_dotenv()

class Config:
    
    # db_user = os.getenv("DB_USER")
    # db_pass_raw = os.getenv("DB_PASSWORD", "")
    # db_host = os.getenv("DB_HOST", "localhost")
    # db_name = os.getenv("DB_NAME")
    # db_pass = quote_plus(db_pass_raw)

    # SQLALCHEMY_DATABASE_URI = (
    #     f"mysql+pymysql://{db_user}:{db_pass}@{db_host}/{db_name}"
    # )
    # SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "a-default-super-secret-key-that-is-long")

    JWT_TOKEN_LOCATION = ["cookies"]
    JWT_COOKIE_CSRF_PROTECT = True
    # JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=10)
    JWT_SESSION_COOKIE = True 