import os
from dotenv import load_dotenv

loaded = load_dotenv()

if not loaded:
    raise Exception("No .env file provided")

def get_env(name:str)-> str | None:
    return os.getenv(name)
