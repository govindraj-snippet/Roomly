from app.main import app
from app.models.user import User
from app.models.preference import Preference
from app.api import auth, users, preferences

print('=== IMPLEMENTED FEATURES ===')
print('Week 1 - Project Setup:')
print('  - FastAPI backend with CORS')
print('  - Next.js frontend with shadcn/ui')
print('  - JWT auth & Redis caching')
print('  - Cookie-based auth (HttpOnly)')
print()
print('Week 2 - Database & Models:')
print('  - User model (email, password, profile)')
print('  - Preference model (location, budget, habits)')
print('  - Alembic migrations (3 migrations)')
print('  - Preferences CRUD endpoints')
print()
print('Week 3 - Authentication:')
print('  - POST /api/auth/register')
print('  - POST /api/auth/login')
print('  - POST /api/auth/logout')
print('  - POST /api/auth/refresh')
print('  - GET  /api/auth/me')
print('  - POST /api/auth/send-verification')
print('  - POST /api/auth/verify-email')
print('  - GET/PUT/DELETE /api/preferences')
print()
print('All backend routes:')
for route in app.routes:
    if hasattr(route, 'path') and hasattr(route, 'methods'):
        print(f'  {list(route.methods)[0]} {route.path}')
