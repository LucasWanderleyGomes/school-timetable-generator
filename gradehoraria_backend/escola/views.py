from rest_framework import viewsets, status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import (
    Configuracao, Disciplina, Professor, Turma,
    ItemCurriculo, GradeGerada, AulaAlocada,
)
from .serializers import (
    ConfiguracaoSerializer, DisciplinaSerializer, ProfessorSerializer,
    TurmaSerializer, ItemCurriculoSerializer, GradeGeradaSerializer,
)
from .services.scheduler import gerar_grade, validar_sem_conflitos


class DisciplinaViewSet(viewsets.ModelViewSet):
    queryset = Disciplina.objects.all()
    serializer_class = DisciplinaSerializer


class ProfessorViewSet(viewsets.ModelViewSet):
    queryset = Professor.objects.all().prefetch_related("disciplinas", "indisponibilidades")
    serializer_class = ProfessorSerializer


class TurmaViewSet(viewsets.ModelViewSet):
    queryset = Turma.objects.all()
    serializer_class = TurmaSerializer


class ItemCurriculoViewSet(viewsets.ModelViewSet):
    queryset = ItemCurriculo.objects.all().select_related("turma", "disciplina", "professor")
    serializer_class = ItemCurriculoSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        turma_id = self.request.query_params.get("turma")
        if turma_id:
            qs = qs.filter(turma_id=turma_id)
        return qs


@api_view(["GET", "PUT"])
def configuracao_view(request):
    config = Configuracao.carregar()
    if request.method == "PUT":
        serializer = ConfiguracaoSerializer(config, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
    return Response(ConfiguracaoSerializer(config).data)


@api_view(["POST"])
def gerar_grade_view(request):
    config = Configuracao.carregar()
    turmas = list(Turma.objects.all())
    professores = list(Professor.objects.all().prefetch_related("indisponibilidades"))

    # anexa indisponibilidades como set de tuplas (dia, periodo), como o motor espera
    for p in professores:
        p.indisponibilidades_set = {(i.dia, i.periodo) for i in p.indisponibilidades.all()}

    curriculo = {}
    for item in ItemCurriculo.objects.all():
        curriculo.setdefault(item.turma_id, []).append({
            "disciplina_id": item.disciplina_id,
            "professor_id": item.professor_id,
            "aulas_por_semana": item.aulas_por_semana,
        })

    resultado = gerar_grade(
        dias=config.dias,
        periodos=config.periodos_por_dia,
        turmas=turmas,
        professores=professores,
        curriculo=curriculo,
    )

    if resultado is None:
        return Response(
            {"detail": "Não foi possível gerar nenhuma alocação."},
            status=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )

    if resultado.vazio:
        return Response(
            {"detail": "Cadastre turmas, professores e currículo antes de gerar a grade."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # validação de segurança: garante 0 conflitos antes de persistir
    conflitos = validar_sem_conflitos(resultado.alocacoes)
    if conflitos:
        return Response(
            {"detail": f"Geração abortada: {conflitos} conflito(s) detectado(s) internamente."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    grade = GradeGerada.objects.create(
        sucesso=resultado.sucesso,
        tentativas=resultado.tentativas,
        aulas_nao_alocadas=[
            {"turma_id": f.turma_id, "disciplina_id": f.disciplina_id, "professor_id": f.professor_id}
            for f in resultado.falhas
        ],
    )
    AulaAlocada.objects.bulk_create([
        AulaAlocada(
            grade=grade, turma_id=a.turma_id, disciplina_id=a.disciplina_id,
            professor_id=a.professor_id, dia=a.dia, periodo=a.periodo,
        )
        for a in resultado.alocacoes
    ])

    return Response(GradeGeradaSerializer(grade).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def ultima_grade_view(request):
    grade = GradeGerada.objects.first()
    if not grade:
        return Response({"detail": "Nenhuma grade foi gerada ainda."}, status=status.HTTP_404_NOT_FOUND)
    return Response(GradeGeradaSerializer(grade).data)
