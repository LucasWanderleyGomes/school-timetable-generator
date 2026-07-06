from rest_framework import serializers
from .models import (
    Configuracao, Disciplina, Professor, Indisponibilidade,
    Turma, ItemCurriculo, GradeGerada, AulaAlocada,
)


class ConfiguracaoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Configuracao
        fields = ["dias", "periodos_por_dia", "capacidade_semanal"]
        read_only_fields = ["capacidade_semanal"]


class DisciplinaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Disciplina
        fields = ["id", "nome", "cor"]


class IndisponibilidadeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Indisponibilidade
        fields = ["id", "dia", "periodo"]


class ProfessorSerializer(serializers.ModelSerializer):
    indisponibilidades = IndisponibilidadeSerializer(many=True, required=False)
    disciplinas = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Disciplina.objects.all(), required=False
    )

    class Meta:
        model = Professor
        fields = ["id", "nome", "disciplinas", "indisponibilidades"]

    def create(self, validated_data):
        indisponibilidades_data = validated_data.pop("indisponibilidades", [])
        disciplinas = validated_data.pop("disciplinas", [])
        professor = Professor.objects.create(**validated_data)
        professor.disciplinas.set(disciplinas)
        for item in indisponibilidades_data:
            Indisponibilidade.objects.create(professor=professor, **item)
        return professor

    def update(self, instance, validated_data):
        indisponibilidades_data = validated_data.pop("indisponibilidades", None)
        disciplinas = validated_data.pop("disciplinas", None)
        instance.nome = validated_data.get("nome", instance.nome)
        instance.save()
        if disciplinas is not None:
            instance.disciplinas.set(disciplinas)
        if indisponibilidades_data is not None:
            instance.indisponibilidades.all().delete()
            for item in indisponibilidades_data:
                Indisponibilidade.objects.create(professor=instance, **item)
        return instance


class TurmaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Turma
        fields = ["id", "nome"]


class ItemCurriculoSerializer(serializers.ModelSerializer):
    disciplina_nome = serializers.CharField(source="disciplina.nome", read_only=True)
    professor_nome = serializers.CharField(source="professor.nome", read_only=True)

    class Meta:
        model = ItemCurriculo
        fields = [
            "id", "turma", "disciplina", "professor",
            "aulas_por_semana", "disciplina_nome", "professor_nome",
        ]

    def validate(self, attrs):
        professor = attrs.get("professor") or getattr(self.instance, "professor", None)
        disciplina = attrs.get("disciplina") or getattr(self.instance, "disciplina", None)
        if professor and disciplina and not professor.disciplinas.filter(pk=disciplina.pk).exists():
            raise serializers.ValidationError(
                f"{professor.nome} não está habilitado para lecionar {disciplina.nome}."
            )
        return attrs


class AulaAlocadaSerializer(serializers.ModelSerializer):
    disciplina_nome = serializers.CharField(source="disciplina.nome", read_only=True)
    disciplina_cor = serializers.CharField(source="disciplina.cor", read_only=True)
    professor_nome = serializers.CharField(source="professor.nome", read_only=True)
    turma_nome = serializers.CharField(source="turma.nome", read_only=True)

    class Meta:
        model = AulaAlocada
        fields = [
            "id", "turma", "turma_nome", "disciplina", "disciplina_nome",
            "disciplina_cor", "professor", "professor_nome", "dia", "periodo",
        ]


class GradeGeradaSerializer(serializers.ModelSerializer):
    aulas = AulaAlocadaSerializer(many=True, read_only=True)

    class Meta:
        model = GradeGerada
        fields = ["id", "criada_em", "sucesso", "tentativas", "aulas_nao_alocadas", "aulas"]
