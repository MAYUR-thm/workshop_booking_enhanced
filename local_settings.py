import os
from pathlib import Path

# Build paths inside the project like this: os.path.join(BASE_DIR, ...)
BASE_DIR = Path(__file__).resolve().parent.parent

# This file contains all information related to admin credentials for email,
# db etc.

EMAIL_HOST = 'YOUR HOST'
EMAIL_PORT = 'YOUR HOST PORT'
EMAIL_HOST_USER = 'Your mail'
EMAIL_HOST_PASSWORD = 'Your Password'
EMAIL_USE_TLS = True
SENDER_EMAIL = 'YOUR PRODUCTION MAIL'

# Static files settings
STATIC_URL = '/static/'
STATICFILES_DIRS = [
    os.path.join(BASE_DIR, 'static'),
]
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')