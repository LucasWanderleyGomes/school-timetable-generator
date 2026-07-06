import pytest
from django.contrib.auth.models import User
from django.core.cache import cache
from rest_framework.test import APIClient


@pytest.fixture(autouse=True)
def limpar_cache():
    cache.clear()
    yield
    cache.clear()


@pytest.fixture
def client():
    return APIClient()


@pytest.mark.django_db
def test_endpoint_protegido_exige_token(client):
    resp = client.get("/api/turmas/")
    assert resp.status_code == 401


@pytest.mark.django_db
def test_registro_cria_usuario(client):
    resp = client.post(
        "/api/auth/registrar/",
        {"username": "lucas", "email": "lucas@example.com", "password": "SenhaForte123!"},
        format="json",
    )
    assert resp.status_code == 201
    assert User.objects.filter(username="lucas").exists()


@pytest.mark.django_db
def test_registro_rejeita_senha_fraca(client):
    resp = client.post(
        "/api/auth/registrar/",
        {"username": "fraco", "email": "fraco@example.com", "password": "123"},
        format="json",
    )
    assert resp.status_code == 400


@pytest.mark.django_db
def test_registro_rejeita_username_duplicado(client):
    User.objects.create_user(username="lucas", email="a@example.com", password="SenhaForte123!")
    resp = client.post(
        "/api/auth/registrar/",
        {"username": "lucas", "email": "b@example.com", "password": "SenhaForte123!"},
        format="json",
    )
    assert resp.status_code == 400


@pytest.mark.django_db
def test_registro_rejeita_email_duplicado(client):
    User.objects.create_user(username="lucas", email="a@example.com", password="SenhaForte123!")
    resp = client.post(
        "/api/auth/registrar/",
        {"username": "outro", "email": "a@example.com", "password": "SenhaForte123!"},
        format="json",
    )
    assert resp.status_code == 400


@pytest.mark.django_db
def test_login_com_credenciais_corretas_retorna_tokens(client):
    User.objects.create_user(username="lucas", email="a@example.com", password="SenhaForte123!")
    resp = client.post("/api/auth/token/", {"username": "lucas", "password": "SenhaForte123!"}, format="json")
    assert resp.status_code == 200
    assert "access" in resp.data and "refresh" in resp.data


@pytest.mark.django_db
def test_login_com_senha_errada_falha(client):
    User.objects.create_user(username="lucas", email="a@example.com", password="SenhaForte123!")
    resp = client.post("/api/auth/token/", {"username": "lucas", "password": "errada"}, format="json")
    assert resp.status_code == 401


@pytest.mark.django_db
def test_token_da_acesso_a_endpoint_protegido(client):
    User.objects.create_user(username="lucas", email="a@example.com", password="SenhaForte123!")
    login = client.post("/api/auth/token/", {"username": "lucas", "password": "SenhaForte123!"}, format="json")
    access = login.data["access"]

    client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
    resp = client.get("/api/turmas/")
    assert resp.status_code == 200


@pytest.mark.django_db
def test_login_e_throttled_apos_varias_tentativas(client):
    User.objects.create_user(username="lucas", email="a@example.com", password="SenhaForte123!")
    respostas = []
    for _ in range(7):
        r = client.post("/api/auth/token/", {"username": "lucas", "password": "errada"}, format="json")
        respostas.append(r.status_code)
    assert 429 in respostas


@pytest.mark.django_db
def test_endpoint_eu_retorna_usuario_autenticado(client):
    User.objects.create_user(username="lucas", email="a@example.com", password="SenhaForte123!")
    login = client.post("/api/auth/token/", {"username": "lucas", "password": "SenhaForte123!"}, format="json")
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    resp = client.get("/api/auth/eu/")
    assert resp.status_code == 200
    assert resp.data["username"] == "lucas"
