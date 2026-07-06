"""
Motor de geração de grade horária.

Mesma estratégia validada no protótipo em JS: tenta várias vezes montar a
grade em ordem aleatória, alocando cada aula no primeiro horário livre que
não gera conflito. Guarda a melhor tentativa (menos falhas) caso nenhuma
tentativa feche 100%.
"""
import random
from dataclasses import dataclass, field


@dataclass
class Unidade:
    turma_id: int
    disciplina_id: int
    professor_id: int


@dataclass
class Alocacao:
    turma_id: int
    disciplina_id: int
    professor_id: int
    dia: int
    periodo: int


@dataclass
class ResultadoGeracao:
    sucesso: bool
    alocacoes: list = field(default_factory=list)
    falhas: list = field(default_factory=list)
    tentativas: int = 0
    vazio: bool = False


def gerar_grade(dias, periodos, turmas, professores, curriculo, max_tentativas=400):
    """
    dias: list de nomes de dias (só o tamanho importa)
    periodos: int, aulas por dia
    turmas: list de objetos com .id
    professores: list de objetos com .id e .indisponibilidades (set de (dia, periodo))
    curriculo: dict turma_id -> list de dicts {disciplina_id, professor_id, aulas_por_semana}
    """
    unidades_base = []
    for turma in turmas:
        for item in curriculo.get(turma.id, []):
            if not item.get("disciplina_id") or not item.get("professor_id"):
                continue
            for _ in range(item["aulas_por_semana"]):
                unidades_base.append(
                    Unidade(turma.id, item["disciplina_id"], item["professor_id"])
                )

    if not unidades_base:
        return ResultadoGeracao(sucesso=False, vazio=True)

    slots = [(d, p) for d in range(len(dias)) for p in range(periodos)]
    professores_por_id = {p.id: p for p in professores}

    melhor = None
    melhor_falhas = float("inf")

    for tentativa in range(max_tentativas):
        unidades = unidades_base[:]
        random.shuffle(unidades)

        turma_ocupado = {t.id: set() for t in turmas}
        prof_ocupado = {p.id: set() for p in professores}
        turma_disciplina_dia = {}
        alocacoes = []
        falhas = []

        for u in unidades:
            prof = professores_por_id.get(u.professor_id)
            indisponivel = getattr(prof, "indisponibilidades_set", set()) if prof else set()

            candidatos = slots[:]
            random.shuffle(candidatos)
            candidatos = [
                (d, p) for (d, p) in candidatos
                if (d, p) not in turma_ocupado[u.turma_id]
                and (d, p) not in prof_ocupado.get(u.professor_id, set())
                and (d, p) not in indisponivel
            ]

            sem_repeticao = [
                (d, p) for (d, p) in candidatos
                if (u.disciplina_id, d) not in turma_disciplina_dia.get(u.turma_id, set())
            ]

            escolha = (sem_repeticao or candidatos)
            escolha = escolha[0] if escolha else None

            if escolha is None:
                falhas.append(u)
                continue

            d, p = escolha
            turma_ocupado[u.turma_id].add((d, p))
            prof_ocupado.setdefault(u.professor_id, set()).add((d, p))
            turma_disciplina_dia.setdefault(u.turma_id, set()).add((u.disciplina_id, d))
            alocacoes.append(Alocacao(u.turma_id, u.disciplina_id, u.professor_id, d, p))

        if not falhas:
            return ResultadoGeracao(sucesso=True, alocacoes=alocacoes, tentativas=tentativa + 1)

        if len(falhas) < melhor_falhas:
            melhor_falhas = len(falhas)
            melhor = ResultadoGeracao(
                sucesso=False, alocacoes=alocacoes, falhas=falhas, tentativas=tentativa + 1
            )

    return melhor


def validar_sem_conflitos(alocacoes):
    """Confere que nenhuma turma ou professor tem duas aulas no mesmo dia/período."""
    turma_slot = set()
    prof_slot = set()
    conflitos = 0
    for a in alocacoes:
        kt = (a.turma_id, a.dia, a.periodo)
        kp = (a.professor_id, a.dia, a.periodo)
        if kt in turma_slot:
            conflitos += 1
        if kp in prof_slot:
            conflitos += 1
        turma_slot.add(kt)
        prof_slot.add(kp)
    return conflitos
