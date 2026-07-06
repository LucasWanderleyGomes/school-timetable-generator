from django.core.management.base import BaseCommand
from escola.models import Configuracao, Disciplina, Professor, Turma, ItemCurriculo


class Command(BaseCommand):
    help = "Popula o banco com dados de exemplo (2 turmas, 4 professores, 5 disciplinas)."

    def handle(self, *args, **options):
        Configuracao.objects.update_or_create(
            pk=1, defaults={"dias": ["Seg", "Ter", "Qua", "Qui", "Sex"], "periodos_por_dia": 6}
        )

        disciplinas = {
            "Matemática": "#2F6F5E",
            "Português": "#B5651D",
            "História": "#5B5EA6",
            "Geografia": "#3E7CB1",
            "Ciências": "#4F7942",
        }
        disc_obj = {}
        for nome, cor in disciplinas.items():
            obj, _ = Disciplina.objects.update_or_create(nome=nome, defaults={"cor": cor})
            disc_obj[nome] = obj

        professores_config = {
            "Ana Souza": ["Matemática"],
            "Bruno Lima": ["Português"],
            "Carla Nunes": ["História", "Geografia"],
            "Diego Alves": ["Ciências"],
        }
        prof_obj = {}
        for nome, discs in professores_config.items():
            obj, _ = Professor.objects.get_or_create(nome=nome)
            obj.disciplinas.set([disc_obj[d] for d in discs])
            prof_obj[nome] = obj

        turmas_nomes = ["6º Ano A", "6º Ano B"]
        turma_obj = {}
        for nome in turmas_nomes:
            obj, _ = Turma.objects.get_or_create(nome=nome)
            turma_obj[nome] = obj

        curriculo_padrao = [
            ("Matemática", "Ana Souza", 5),
            ("Português", "Bruno Lima", 5),
            ("História", "Carla Nunes", 4),
            ("Geografia", "Carla Nunes", 3),
            ("Ciências", "Diego Alves", 4),
        ]
        for turma in turma_obj.values():
            for disc_nome, prof_nome, aulas in curriculo_padrao:
                ItemCurriculo.objects.update_or_create(
                    turma=turma,
                    disciplina=disc_obj[disc_nome],
                    defaults={"professor": prof_obj[prof_nome], "aulas_por_semana": aulas},
                )

        self.stdout.write(self.style.SUCCESS("Dados de exemplo carregados com sucesso."))
