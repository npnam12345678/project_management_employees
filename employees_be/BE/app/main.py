from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import router
from app.database import Base, engine


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Employees Management System", lifespan=lifespan)

# Setup CORS for Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://projectmanagementemployees-l2j3.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)



@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors: list[dict[str, object]] = []
    for error in exc.errors():
        loc = list(error.get("loc", []))
        msg = error.get("msg", "")
        if msg == "Field required":
            msg = "Required"
        if msg.startswith("Value error, "):
            msg = msg.replace("Value error, ", "")
        errors.append({"loc": loc, "msg": msg, "type": error.get("type", "value_error")})

    return JSONResponse(status_code=422, content={"detail": errors})

