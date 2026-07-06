from django.contrib import admin
from .models import (
    Configuracao, Disciplina, Professor, Indisponibilidade,
    Turma, ItemCurriculo, GradeGerada, AulaAlocada,
)


@admin.register(Configuracao)
class ConfiguracaoAdmin(admin.ModelAdmin):
    list_display = ["dias", "periodos_por_dia"]


@admin.register(Disciplina)
class DisciplinaAdmin(admin.ModelAdmin):
    list_display = ["nome", "cor"]
    search_fields = ["nome"]


class IndisponibilidadeInline(admin.TabularInline):
    model = Indisponibilidade
    extra = 0


@admin.register(Professor)
class ProfessorAdmin(admin.ModelAdmin):
    list_display = ["nome"]
    filter_horizontal = ["disciplinas"]
    search_fields = ["nome"]
    inlines = [IndisponibilidadeInline]


@admin.register(Turma)
class TurmaAdmin(admin.ModelAdmin):
    list_display = ["nome"]
    search_fields = ["nome"]


@admin.register(ItemCurriculo)
class ItemCurriculoAdmin(admin.ModelAdmin):
    list_display = ["turma", "disciplina", "professor", "aulas_por_semana"]
    list_filter = ["turma", "disciplina"]


class AulaAlocadaInline(admin.TabularInline):
    model = AulaAlocada
    extra = 0
    can_delete = False


@admin.register(GradeGerada)
class GradeGeradaAdmin(admin.ModelAdmin):
    list_display = ["id", "criada_em", "sucesso", "tentativas"]
    inlines = [AulaAlocadaInline]
