import os
import sys

# Add the parent directory (backend) to the system path
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from src.main import app

# Vercel Serverless Function entry point
# This file exposes the FastAPI app instance for Vercel to pick up
