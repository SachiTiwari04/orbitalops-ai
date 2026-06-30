from fastapi import FastAPI


app = FastAPI(
    title="OrbitalOps AI",
    description="AI-powered Mission Operations Platform",
    version="0.1.0",
)


@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "Welcome to OrbitalOps AI"}
