from django.db import models
from django.core.exceptions import ValidationError


class Configuracao(models.Model):
    """Configuração única da instituição (dias letivos e aulas por dia)."""

    dias = models.JSONField(
        default=list,
        help_text="Lista de dias letivos, ex: ['Seg','Ter','Qua','Qui','Sex']",
    )
    periodos_por_dia = models.PositiveSmallIntegerField(default=6)

    class Meta:
        verbose_name = "Configuração"
        verbose_name_plural = "Configuração"

    def save(self, *args, **kwargs):
        # garante singleton: sempre pk=1
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def carregar(cls):
        obj, _ = cls.objects.get_or_create(
            pk=1, defaults={"dias": ["Seg", "Ter", "Qua", "Qui", "Sex"], "periodos_por_dia": 6}
        )
        return obj

    @property
    def capacidade_semanal(self):
        return len(self.dias) * self.periodos_por_dia

    def __str__(self):
        return f"{len(self.dias)} dias × {self.periodos_por_dia} aulas"


class Disciplina(models.Model):
    nome = models.CharField(max_length=100, unique=True)
    cor = models.CharField(max_length=7, default="#2F6F5E", help_text="Cor em hexadecimal, ex: #2F6F5E")

    class Meta:
        ordering = ["nome"]

    def __str__(self):
        return self.nome


class Professor(models.Model):
    nome = models.CharField(max_length=150)
    disciplinas = models.ManyToManyField(Disciplina, related_name="professores", blank=True)

    class Meta:
        ordering = ["nome"]

    def __str__(self):
        return self.nome


class Indisponibilidade(models.Model):
    """Um horário (dia x período) em que um professor não pode dar aula."""

    professor = models.ForeignKey(Professor, on_delete=models.CASCADE, related_name="indisponibilidades")
    dia = models.PositiveSmallIntegerField(help_text="Índice do dia (0 = primeiro dia letivo)")
    periodo = models.PositiveSmallIntegerField(help_text="Índice do período (0 = 1ª aula)")

    class Meta:
        unique_together = ("professor", "dia", "periodo")
        ordering = ["dia", "periodo"]

    def __str__(self):
        return f"{self.professor.nome}: dia {self.dia}, período {self.periodo}"


class Turma(models.Model):
    nome = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ["nome"]

    def __str__(self):
        return self.nome


class ItemCurriculo(models.Model):
    """Uma disciplina no currículo semanal de uma turma, com o professor responsável."""

    turma = models.ForeignKey(Turma, on_delete=models.CASCADE, related_name="curriculo")
    disciplina = models.ForeignKey(Disciplina, on_delete=models.CASCADE, related_name="itens_curriculo")
    professor = models.ForeignKey(Professor, on_delete=models.CASCADE, related_name="itens_curriculo")
    aulas_por_semana = models.PositiveSmallIntegerField(default=2)

    class Meta:
        unique_together = ("turma", "disciplina")
        ordering = ["turma", "disciplina"]

    def clean(self):
        if self.professor_id and self.disciplina_id:
            if not self.professor.disciplinas.filter(pk=self.disciplina_id).exists():
                raise ValidationError(
                    f"{self.professor} não está habilitado para lecionar {self.disciplina}."
                )

    def __str__(self):
        return f"{self.turma} — {self.disciplina} ({self.aulas_por_semana}x/sem, {self.professor})"


class GradeGerada(models.Model):
    """Registro de uma execução do gerador de grade."""

    criada_em = models.DateTimeField(auto_now_add=True)
    sucesso = models.BooleanField(default=False)
    tentativas = models.PositiveIntegerField(default=0)
    aulas_nao_alocadas = models.JSONField(default=list, blank=True)

    class Meta:
        ordering = ["-criada_em"]

    def __str__(self):
        status = "sucesso" if self.sucesso else "parcial"
        return f"Grade #{self.pk} ({status}, {self.criada_em:%d/%m/%Y %H:%M})"


class AulaAlocada(models.Model):
    """Uma aula alocada em um dia/período específico, resultado da geração."""

    grade = models.ForeignKey(GradeGerada, on_delete=models.CASCADE, related_name="aulas")
    turma = models.ForeignKey(Turma, on_delete=models.CASCADE, related_name="aulas_alocadas")
    disciplina = models.ForeignKey(Disciplina, on_delete=models.CASCADE, related_name="aulas_alocadas")
    professor = models.ForeignKey(Professor, on_delete=models.CASCADE, related_name="aulas_alocadas")
    dia = models.PositiveSmallIntegerField()
    periodo = models.PositiveSmallIntegerField()

    class Meta:
        ordering = ["dia", "periodo"]

    def __str__(self):
        return f"{self.turma} · {self.disciplina} · dia {self.dia} período {self.periodo}"
