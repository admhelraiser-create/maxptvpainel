from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

ADMIN_USER = os.environ.get('ADMIN_USER', 'admin')
ADMIN_PASS = os.environ.get('ADMIN_PASS', 'admin123')
ADMIN_TOKEN = os.environ.get('ADMIN_TOKEN', 'iptv-admin-token-secret')

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = FastAPI(title="IPTV Sales API")
api_router = APIRouter(prefix="/api")


# -------------------- Models --------------------
class Plan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    key: str  # mensal, bimestral, semestral, anual
    name_pt: str
    name_es: str
    name_en: str
    months: int
    price: float
    original_price: Optional[float] = None
    badge_pt: Optional[str] = None
    badge_es: Optional[str] = None
    badge_en: Optional[str] = None
    highlight: bool = False
    features_pt: List[str] = []
    features_es: List[str] = []
    features_en: List[str] = []
    active: bool = True


class PlanCreate(BaseModel):
    key: str
    name_pt: str
    name_es: str
    name_en: str
    months: int
    price: float
    original_price: Optional[float] = None
    badge_pt: Optional[str] = None
    badge_es: Optional[str] = None
    badge_en: Optional[str] = None
    highlight: bool = False
    features_pt: List[str] = []
    features_es: List[str] = []
    features_en: List[str] = []
    active: bool = True


class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    plan_key: str
    plan_name: str
    plan_price: float
    locale: str = "pt-BR"
    notes: Optional[str] = None
    status: str = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class Trial(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    locale: str = "pt-BR"
    status: str = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class TrialCreate(BaseModel):
    name: str
    phone: str
    locale: str = "pt-BR"


class OrderCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    plan_key: str
    locale: str = "pt-BR"
    notes: Optional[str] = None


class LoginRequest(BaseModel):
    username: str
    password: str


class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "settings"
    whatsapp_number: str = "5511999999999"
    business_name: str = "NeonStream IPTV"
    support_email: str = "contato@neonstream.tv"


class SettingsUpdate(BaseModel):
    whatsapp_number: Optional[str] = None
    business_name: Optional[str] = None
    support_email: Optional[str] = None


# -------------------- Auth --------------------
def require_admin(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing token")
    token = authorization.replace("Bearer ", "")
    if token != ADMIN_TOKEN:
        raise HTTPException(status_code=401, detail="Invalid token")
    return True


# -------------------- Routes --------------------
@api_router.get("/")
async def root():
    return {"message": "IPTV Sales API", "status": "ok"}


@api_router.post("/admin/login")
async def admin_login(payload: LoginRequest):
    if payload.username == ADMIN_USER and payload.password == ADMIN_PASS:
        return {"token": ADMIN_TOKEN, "user": {"username": ADMIN_USER}}
    raise HTTPException(status_code=401, detail="Credenciais inválidas")


# Plans
@api_router.get("/plans", response_model=List[Plan])
async def list_plans(only_active: bool = True):
    query = {"active": True} if only_active else {}
    plans = await db.plans.find(query, {"_id": 0}).to_list(100)
    plans.sort(key=lambda p: p.get("months", 0))
    return plans


@api_router.post("/plans", response_model=Plan)
async def create_plan(payload: PlanCreate, _: bool = Depends(require_admin)):
    plan = Plan(**payload.model_dump())
    await db.plans.insert_one(plan.model_dump())
    return plan


@api_router.put("/plans/{plan_id}", response_model=Plan)
async def update_plan(plan_id: str, payload: PlanCreate, _: bool = Depends(require_admin)):
    existing = await db.plans.find_one({"id": plan_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Plan not found")
    updates = payload.model_dump()
    await db.plans.update_one({"id": plan_id}, {"$set": updates})
    merged = {**existing, **updates}
    return Plan(**merged)


@api_router.delete("/plans/{plan_id}")
async def delete_plan(plan_id: str, _: bool = Depends(require_admin)):
    res = await db.plans.delete_one({"id": plan_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Plan not found")
    return {"deleted": True}


# Orders
@api_router.post("/orders", response_model=Order)
async def create_order(payload: OrderCreate):
    plan = await db.plans.find_one({"key": payload.plan_key}, {"_id": 0})
    if not plan:
        raise HTTPException(status_code=404, detail="Plano não encontrado")
    order = Order(
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        plan_key=plan["key"],
        plan_name=plan["name_pt"],
        plan_price=plan["price"],
        locale=payload.locale,
        notes=payload.notes,
    )
    await db.orders.insert_one(order.model_dump())
    return order


@api_router.get("/orders", response_model=List[Order])
async def list_orders(_: bool = Depends(require_admin)):
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    orders.sort(key=lambda o: o.get("created_at", ""), reverse=True)
    return orders


@api_router.delete("/orders/{order_id}")
async def delete_order(order_id: str, _: bool = Depends(require_admin)):
    res = await db.orders.delete_one({"id": order_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"deleted": True}


# Trials
@api_router.post("/trial", response_model=Trial)
async def create_trial(payload: TrialCreate):
    trial = Trial(name=payload.name, phone=payload.phone, locale=payload.locale)
    await db.trials.insert_one(trial.model_dump())
    return trial


@api_router.get("/trials", response_model=List[Trial])
async def list_trials(_: bool = Depends(require_admin)):
    trials = await db.trials.find({}, {"_id": 0}).to_list(1000)
    trials.sort(key=lambda t: t.get("created_at", ""), reverse=True)
    return trials


@api_router.delete("/trials/{trial_id}")
async def delete_trial(trial_id: str, _: bool = Depends(require_admin)):
    res = await db.trials.delete_one({"id": trial_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Trial not found")
    return {"deleted": True}


# Settings
@api_router.get("/settings", response_model=Settings)
async def get_settings():
    s = await db.settings.find_one({"id": "settings"}, {"_id": 0})
    if not s:
        defaults = Settings().model_dump()
        await db.settings.insert_one(defaults)
        return Settings(**defaults)
    return Settings(**s)


@api_router.put("/settings", response_model=Settings)
async def update_settings(payload: SettingsUpdate, _: bool = Depends(require_admin)):
    existing = await db.settings.find_one({"id": "settings"}, {"_id": 0})
    if not existing:
        existing = Settings().model_dump()
        await db.settings.insert_one(existing)
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if updates:
        await db.settings.update_one({"id": "settings"}, {"$set": updates})
    merged = {**existing, **updates}
    return Settings(**merged)


# -------------------- Seed --------------------
DEFAULT_PLANS = [
    {
        "key": "mensal",
        "name_pt": "Mensal", "name_es": "Mensual", "name_en": "Monthly",
        "months": 1, "price": 49.90, "original_price": None,
        "highlight": False,
        "features_pt": ["+120.000 conteúdos", "Qualidade 4K Ultra HD", "1 dispositivo", "Suporte 24/7"],
        "features_es": ["+120.000 contenidos", "Calidad 4K Ultra HD", "1 dispositivo", "Soporte 24/7"],
        "features_en": ["+120,000 contents", "4K Ultra HD quality", "1 device", "24/7 support"],
    },
    {
        "key": "bimestral",
        "name_pt": "Bimestral", "name_es": "Bimestral", "name_en": "Bimonthly",
        "months": 2, "price": 89.90, "original_price": 99.80,
        "badge_pt": "Economize 10%", "badge_es": "Ahorra 10%", "badge_en": "Save 10%",
        "highlight": False,
        "features_pt": ["+120.000 conteúdos", "Qualidade 4K Ultra HD", "2 dispositivos", "Suporte 24/7", "EPG completo"],
        "features_es": ["+120.000 contenidos", "Calidad 4K Ultra HD", "2 dispositivos", "Soporte 24/7", "EPG completo"],
        "features_en": ["+120,000 contents", "4K Ultra HD quality", "2 devices", "24/7 support", "Full EPG"],
    },
    {
        "key": "semestral",
        "name_pt": "Semestral", "name_es": "Semestral", "name_en": "Semiannual",
        "months": 6, "price": 249.90, "original_price": 299.40,
        "badge_pt": "Mais Vendido", "badge_es": "Más Vendido", "badge_en": "Best Seller",
        "highlight": True,
        "features_pt": ["+120.000 conteúdos", "Qualidade 4K Ultra HD", "3 dispositivos", "Suporte VIP 24/7", "EPG completo", "VOD ilimitado"],
        "features_es": ["+120.000 contenidos", "Calidad 4K Ultra HD", "3 dispositivos", "Soporte VIP 24/7", "EPG completo", "VOD ilimitado"],
        "features_en": ["+120,000 contents", "4K Ultra HD quality", "3 devices", "24/7 VIP support", "Full EPG", "Unlimited VOD"],
    },
    {
        "key": "anual",
        "name_pt": "Anual", "name_es": "Anual", "name_en": "Annual",
        "months": 12, "price": 449.90, "original_price": 598.80,
        "badge_pt": "Melhor Oferta", "badge_es": "Mejor Oferta", "badge_en": "Best Deal",
        "highlight": False,
        "features_pt": ["+120.000 conteúdos", "Qualidade 4K Ultra HD", "5 dispositivos", "Suporte VIP 24/7", "EPG completo", "VOD ilimitado", "Canais adultos opcionais"],
        "features_es": ["+120.000 contenidos", "Calidad 4K Ultra HD", "5 dispositivos", "Soporte VIP 24/7", "EPG completo", "VOD ilimitado", "Canales adultos opcionales"],
        "features_en": ["+120,000 contents", "4K Ultra HD quality", "5 devices", "24/7 VIP support", "Full EPG", "Unlimited VOD", "Optional adult channels"],
    },
]


@app.on_event("startup")
async def seed_defaults():
    count = await db.plans.count_documents({})
    if count == 0:
        for p in DEFAULT_PLANS:
            plan = Plan(**p)
            await db.plans.insert_one(plan.model_dump())
        logger.info("Seeded default plans")
    s_count = await db.settings.count_documents({"id": "settings"})
    if s_count == 0:
        await db.settings.insert_one(Settings().model_dump())


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
