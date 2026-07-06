from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r"disciplinas", views.DisciplinaViewSet)
router.register(r"professores", views.ProfessorViewSet)
router.register(r"turmas", views.TurmaViewSet)
router.register(r"curriculo", views.ItemCurriculoViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("configuracao/", views.configuracao_view, name="configuracao"),
    path("gerar-grade/", views.gerar_grade_view, name="gerar-grade"),
    path("grade/ultima/", views.ultima_grade_view, name="ultima-grade"),
]
