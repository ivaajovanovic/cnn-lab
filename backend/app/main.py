from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import xray

app = FastAPI(title="CNN Lab API", version="0.1.0")

# Allow requests from the Vite dev server (frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(xray.router)

@app.get("/health")
def health():
    return {"status": "ok"}
