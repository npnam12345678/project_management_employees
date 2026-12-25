from fastapi import APIRouter

from app.api.endpoints import (
    accounts,
    auth,
    departments,
    employees,
    health,
    positions,
)

router = APIRouter()

# Register modular sub-routers
router.include_router(health.router)
router.include_router(auth.router)
router.include_router(departments.router)
router.include_router(positions.router)
router.include_router(employees.router)
router.include_router(accounts.router)
