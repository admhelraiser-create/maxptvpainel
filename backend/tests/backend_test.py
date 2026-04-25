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

    def test_get_settings_iteration3_defaults(self, client):
        # Iteration 3: brand renamed + new fields
        r = client.get(f"{API}/settings")
        assert r.status_code == 200
        s = r.json()
        assert s["business_name"] == "Max IPTV Stream", s
        assert s["whatsapp_number"] == "351932193881"
        assert s["support_email"] == "contato@maxptv.pt"
        assert s["instagram"] == "@dissedias"
        assert "notify_email" in s
        assert s["primary_color"] == "#FFD700"

    def test_update_settings_new_fields_persist(self, client, auth_client):
        original = client.get(f"{API}/settings").json()
        payload = {
            "instagram": "@test_handle",
            "notify_email": "TEST_notify@example.com",
            "primary_color": "#00FF99",
        }
        r = auth_client.put(f"{API}/settings", json=payload)
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["instagram"] == "@test_handle"
        assert body["notify_email"] == "TEST_notify@example.com"
        assert body["primary_color"] == "#00FF99"
        # Verify persistence via GET
        g = client.get(f"{API}/settings").json()
        assert g["instagram"] == "@test_handle"
        assert g["notify_email"] == "TEST_notify@example.com"
        assert g["primary_color"] == "#00FF99"
        # Restore originals
        auth_client.put(f"{API}/settings", json={
            "instagram": original["instagram"],
            "notify_email": original.get("notify_email", ""),
            "primary_color": original["primary_color"],
        })


# ---------- Resend no-op when key missing ----------
class TestResendNoOp:
    def test_order_creation_does_not_fail_without_resend_key(self, client):
        # POST /api/orders triggers send_admin_notification asynchronously.
        # With RESEND_API_KEY empty, it must log and skip without raising.
        payload = {
            "name": "TEST_ResendNoOp",
            "email": "noop@example.com",
            "phone": "+5511900000001",
            "plan_key": "mensal",
        }
        r = client.post(f"{API}/orders", json=payload)
        assert r.status_code == 200, r.text
        assert "id" in r.json()

    def test_trial_creation_does_not_fail_without_resend_key(self, client):
        payload = {"name": "TEST_TrialResendNoOp", "phone": "+5511900000002", "locale": "pt-BR"}
        r = client.post(f"{API}/trial", json=payload)
        assert r.status_code == 200, r.text
        assert "id" in r.json()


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
        # Resolve current semestral price dynamically (admin may have changed it)
        plans = client.get(f"{API}/plans").json()
        sem = next(p for p in plans if p["key"] == "semestral")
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
        assert data["plan_name"] == sem["name_pt"]
        assert data["plan_price"] == sem["price"]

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


# ---------- Trials (new in iteration 2) ----------
class TestTrials:
    def test_create_trial_returns_id(self, client):
        payload = {"name": "TEST_TrialUser", "phone": "+5511900001111", "locale": "pt-BR"}
        r = client.post(f"{API}/trial", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "id" in data and isinstance(data["id"], str) and len(data["id"]) > 0
        assert data["name"] == payload["name"]
        assert data["phone"] == payload["phone"]
        assert data["locale"] == "pt-BR"
        assert data.get("status") == "pending"
        assert "created_at" in data

    def test_trials_requires_auth(self, client):
        r = client.get(f"{API}/trials")
        assert r.status_code == 401

    def test_trials_with_token_lists(self, auth_client):
        r = auth_client.get(f"{API}/trials")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_create_trial_persists_and_admin_can_delete(self, client, auth_client):
        payload = {"name": "TEST_TrialPersist", "phone": "+5511955554444", "locale": "en"}
        c = client.post(f"{API}/trial", json=payload)
        assert c.status_code == 200
        tid = c.json()["id"]
        # Listed in admin
        r = auth_client.get(f"{API}/trials")
        assert r.status_code == 200
        assert any(t["id"] == tid for t in r.json())
        # Delete with admin token
        d = auth_client.delete(f"{API}/trials/{tid}")
        assert d.status_code == 200
        assert d.json().get("deleted") is True
        # Confirm removal
        r2 = auth_client.get(f"{API}/trials")
        assert not any(t["id"] == tid for t in r2.json())

    def test_delete_trial_requires_auth(self, client):
        r = client.delete(f"{API}/trials/some-fake-id")
        assert r.status_code == 401

    def test_delete_nonexistent_trial_returns_404(self, auth_client):
        r = auth_client.delete(f"{API}/trials/nonexistent-id-xyz")
        assert r.status_code == 404

    def test_create_trial_default_locale(self, client):
        # locale optional; default pt-BR
        r = client.post(f"{API}/trial", json={"name": "TEST_NoLocale", "phone": "+5511900000000"})
        assert r.status_code == 200
        assert r.json()["locale"] == "pt-BR"

    def test_create_trial_validation(self, client):
        # missing required name
        r = client.post(f"{API}/trial", json={"phone": "+5511900000000"})
        assert r.status_code == 422
