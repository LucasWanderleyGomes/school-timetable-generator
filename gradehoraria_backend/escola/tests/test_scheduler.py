import pytest
from django.contrib.auth.models import User
from rest_framework.test import APIClient

from escola.models import Configuracao, Disciplina, Professor, Turma, ItemCurriculo
from escola.services.scheduler import gerar_grade, validar_sem_conflitos


@pytest.fixture
def client_autenticado(db):
    User.objects.create_user(username="lucas", password="SenhaForte123!")
    c = APIClient()
    login = c.post("/api/auth/token/", {"username": "lucas", "password": "SenhaForte123!"}, format="json")
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    return c


@pytest.fixture
def cenario_basico(db):
    Configuracao.objects.update_or_create(pk=1, defaults={"dias": ["Seg", "Ter", "Qua", "Qui", "Sex"], "periodos_por_dia": 6})
    mat = Disciplina.objects.create(nome="Matemática", cor="#2F6F5E")
    port = Disciplina.objects.create(nome="Português", cor="#B5651D")
    ana = Professor.objects.create(nome="Ana")
    ana.disciplinas.set([mat])
    bruno = Professor.objects.create(nome="Bruno")
    bruno.disciplinas.set([port])
    turma = Turma.objects.create(nome="6º Ano A")
    ItemCurriculo.objects.create(turma=turma, disciplina=mat, professor=ana, aulas_por_semana=5)
    ItemCurriculo.objects.create(turma=turma, disciplina=port, professor=bruno, aulas_por_semana=5)
    return {"turma": turma, "mat": mat, "port": port, "ana": ana, "bruno": bruno}


def test_gerar_grade_sem_conflitos_no_motor_puro(cenario_basico):
    config = Configuracao.carregar()
    turmas = list(Turma.objects.all())
    professores = list(Professor.objects.all())
    for p in professores:
        p.indisponibilidades_set = set()
    curriculo = {}
    for item in ItemCurriculo.objects.all():
        curriculo.setdefault(item.turma_id, []).append(
            {"disciplina_id": item.disciplina_id, "professor_id": item.professor_id, "aulas_por_semana": item.aulas_por_semana}
        )

    resultado = gerar_grade(config.dias, config.periodos_por_dia, turmas, professores, curriculo)

    assert resultado.sucesso is True
    assert len(resultado.alocacoes) == 10
    assert validar_sem_conflitos(resultado.alocacoes) == 0


def test_item_curriculo_rejeita_professor_nao_habilitado(cenario_basico):
    outra_disciplina = Disciplina.objects.create(nome="Ciências", cor="#4F7942")
    item = ItemCurriculo(turma=cenario_basico["turma"], disciplina=outra_disciplina, professor=cenario_basico["ana"], aulas_por_semana=2)
    with pytest.raises(Exception):
        item.full_clean()


def test_api_gerar_grade_exige_autenticacao(cenario_basico):
    c = APIClient()
    resp = c.post("/api/gerar-grade/")
    assert resp.status_code == 401


def test_api_gerar_grade_end_to_end(client_autenticado, cenario_basico):
    resp = client_autenticado.post("/api/gerar-grade/")
    assert resp.status_code == 201
    assert resp.data["sucesso"] is True
    assert len(resp.data["aulas"]) == 10

    turma_slot = set()
    prof_slot = set()
    for a in resp.data["aulas"]:
        kt = (a["turma"], a["dia"], a["periodo"])
        kp = (a["professor"], a["dia"], a["periodo"])
        assert kt not in turma_slot
        assert kp not in prof_slot
        turma_slot.add(kt)
        prof_slot.add(kp)
