import os
import sys

# 1. Define the absolute path to your app folder
# This matches your cPanel screenshot
BASE_DIR = '/home/ouobwzsi/khalid_backend/backend'

# 2. Add this path to sys.path
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

# 3. Import the application object from app.py
# Passenger looks specifically for a variable named 'application'
from app import application