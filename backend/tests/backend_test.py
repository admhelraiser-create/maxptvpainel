"""Backend API tests for IPTV Sales site."""
import os
import pytest
import requests
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / '.env')

BASE_URL = os.environ['REACT_APP_BACKEND_URL'].rstrip('/') if os.environ.get('REACT_APP_BACKEND_URL') else None
if not BASE_URL:
    # fallback to frontend .env
    fe_env = Path(__file__).resolve().parents[2] / 'frontend' / '.env'
    for line in fe_env.read_text().splitlines():
        if line.startswith('REACT_APP_BACKEND_URL='):
            BASE_URL = line.split('=', 1)[1].strip().rstrip('/')

API = f"{BASE_URL}/api"


@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(client):
    r = client.post(f"{API}/admin/login", json={"username": "admin", "password": "admin123"})
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="session")
def auth_client(client, admin_token):
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json", "Authorization": f"Bearer {admin_token}"})
    return s


# ---------- Plans ----------
class TestPlans:
    def test_get_plans_returns_4_seeded(self, client):
        r = client.get(f"{API}/plans")
        assert r.status_code == 200
        plans = r.json()
        assert len(plans) >= 4
        keys = {p["key"] for p in plans}
        assert {"mensal", "bimestral", "semestral", "anual"}.issubset(keys)

    def test_plan_fields(self, client):
        r = client.get(f"{API}/plans")
        plans = r.json()
        for p in plans:
            for f in ["name_pt", "name_es", "name_en", "price", "months",
                      "features_pt", "features_es", "features_en"]:
                assert f in p, f"missing {f}"
            assert isinstance(p["features_pt"], list)
            assert isinstance(p["price"], (int, float))

    def test_semestral_highlight(self, client):
        r = client.get(f"{API}/plans")
        sem = next(p for p in r.json() if p["key"] == "semestral")
        assert sem["highlight"] is True
        assert sem.get("badge_pt") == "Mais Vendido"


# ---------- Settings ----------
class TestSettings:
    def test_get_settings_default(self, client):
        r = client.get(f"{API}/settings")
        assert r.status_code == 200
        s = r.json()
        assert "whatsapp_number" in s and s["whatsapp_number"]
        assert "support_email" in s and s["support_email"]


# ---------- Auth ----------
class TestAuth:
    def test_login_success(self, client):
        r = client.post(f"{API}/admin/login", json={"username": "admin", "password": "admin123"})
        assert r.status_code == 200
        assert "token" in r.json()

    def test_login_failure(self, client):
        r = client.post(f"{API}/admin/login", json={"username": "admin", "password": "wrong"})
        assert r.status_code == 401

    def test_orders_requires_auth(self, client):
        r = client.get(f"{API}/orders")
        assert r.status_code == 401

    def test_orders_with_token(self, auth_client):
        r = auth_client.get(f"{API}/orders")
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------- Orders ----------
class TestOrders:
    def test_create_order_valid(self, client):
        payload = {
            "name": "TEST_User",
            "email": "test_user@example.com",
            "phone": "+5511999999999",
            "plan_key": "semestral",
            "locale": "pt-BR",
        }
        r = client.post(f"{API}/orders", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "id" in data
        assert data["plan_name"] == "Semestral"
        assert data["plan_price"] == 249.90

    def test_create_order_invalid_plan(self, client):
        payload = {
            "name": "TEST_User2",
            "email": "test2@example.com",
            "phone": "+5511999999999",
            "plan_key": "no-such-plan",
        }
        r = client.post(f"{API}/orders", json=payload)
        assert r.status_code == 404

    def test_order_appears_in_admin_list(self, client, auth_client):
        payload = {
            "name": "TEST_PersistCheck",
            "email": "persist@example.com",
            "phone": "+5511988887777",
            "plan_key": "mensal",
        }
        c = client.post(f"{API}/orders", json=payload)
        assert c.status_code == 200
        oid = c.json()["id"]
        r = auth_client.get(f"{API}/orders")
        assert r.status_code == 200
        assert any(o["id"] == oid for o in r.json())
        # cleanup
        auth_client.delete(f"{API}/orders/{oid}")


# ---------- Settings update / Plan update ----------
class TestAdminUpdates:
    def test_update_settings_whatsapp(self, client, auth_client):
        original = client.get(f"{API}/settings").json()
        new_val = "5511912345678"
        r = auth_client.put(f"{API}/settings", json={"whatsapp_number": new_val})
        assert r.status_code == 200
        assert r.json()["whatsapp_number"] == new_val
        # verify persistence
        g = client.get(f"{API}/settings").json()
        assert g["whatsapp_number"] == new_val
        # restore
        auth_client.put(f"{API}/settings", json={"whatsapp_number": original["whatsapp_number"]})

    def test_update_plan_price(self, client, auth_client):
        plans = client.get(f"{API}/plans").json()
        mensal = next(p for p in plans if p["key"] == "mensal")
        original_price = mensal["price"]
        # full PlanCreate body required
        body = {k: mensal.get(k) for k in [
            "key", "name_pt", "name_es", "name_en", "months", "price",
            "original_price", "badge_pt", "badge_es", "badge_en", "highlight",
            "features_pt", "features_es", "features_en", "active"
        ]}
        body["price"] = 59.90
        r = auth_client.put(f"{API}/plans/{mensal['id']}", json=body)
        assert r.status_code == 200, r.text
        assert r.json()["price"] == 59.90
        # verify
        plans2 = client.get(f"{API}/plans").json()
        m2 = next(p for p in plans2 if p["key"] == "mensal")
        assert m2["price"] == 59.90
        # restore
        body["price"] = original_price
        auth_client.put(f"{API}/plans/{mensal['id']}", json=body)

    def test_settings_update_requires_auth(self, client):
        r = client.put(f"{API}/settings", json={"whatsapp_number": "1"})
        assert r.status_code == 401
