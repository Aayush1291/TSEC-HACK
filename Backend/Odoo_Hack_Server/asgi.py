"""
ASGI config for Odoo_Hack_Server project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/5.1/howto/deployment/asgi/
"""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'Odoo_Hack_Server.settings')

application = get_asgi_application()

# Bind to the Render-assigned port if provided
port = os.environ.get("PORT", "8000")
os.environ["DJANGO_BIND_PORT"] = port