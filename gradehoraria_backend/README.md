# Grade Horária Escolar — Backend Django

API REST (Django + Django REST Framework) para o gerador de grade horária.
Autenticação via JWT, segredos em variáveis de ambiente, testes automatizados.

## Rodando localmente

```bash
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

pip install -r requirements.txt

cp .env.example .env
# edite o .env e gere uma SECRET_KEY própria com:
# python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"

python manage.py migrate
python manage.py seed_demo      # opcional: carrega 2 turmas, 4 professores, 5 disciplinas de exemplo
python manage.py createsuperuser  # opcional: acesso ao /admin

python manage.py runserver
```

A API sobe em `http://localhost:8000/api/`. O admin fica em `http://localhost:8000/admin/`.

**Nunca commite o `.env`** — ele já está no `.gitignore`. O `.env.example` mostra quais
variáveis existem, sem valores reais.

## Autenticação

Toda a API (exceto cadastro/login) exige um JWT válido no header `Authorization: Bearer <token>`.

| Método | URL | Descrição |
|---|---|---|
| POST | `/api/auth/registrar/` | cria uma conta (`username`, `email`, `password`) |
| POST | `/api/auth/token/` | login — retorna `access` (1h) e `refresh` (7 dias) |
| POST | `/api/auth/token/refresh/` | troca um `refresh` por um `access` novo |
| GET | `/api/auth/eu/` | dados do usuário autenticado |

Login e cadastro têm limite de tentativas por IP (`5/min` login, `10/hora` cadastro) contra força bruta.
Senhas passam pelas validações padrão do Django (tamanho mínimo, não pode ser só números, não pode ser comum).

## Endpoints da API principal

| Método | URL | Descrição |
|---|---|---|
| GET/POST | `/api/disciplinas/` | listar / criar disciplinas |
| GET/PUT/PATCH/DELETE | `/api/disciplinas/{id}/` | detalhe |
| GET/POST | `/api/professores/` | listar / criar professores (aceita `disciplinas` e `indisponibilidades` no mesmo payload) |
| GET/PUT/PATCH/DELETE | `/api/professores/{id}/` | detalhe |
| GET/POST | `/api/turmas/` | listar / criar turmas |
| GET/POST | `/api/curriculo/?turma={id}` | listar (filtrando por turma) / criar itens do currículo |
| GET/PUT | `/api/configuracao/` | dias letivos e aulas por dia (registro único) |
| POST | `/api/gerar-grade/` | roda o algoritmo e persiste o resultado |
| GET | `/api/grade/ultima/` | última grade gerada, com todas as aulas alocadas |

Todos exigem token (veja "Autenticação" acima).

## Testes

```bash
python -m pytest -v
```

14 testes cobrindo: bloqueio de endpoints sem token, cadastro (com rejeição de senha fraca,
username/e-mail duplicado), login (credenciais corretas/erradas), rate limiting no login,
geração de grade (motor puro + API completa), e validação de professor não habilitado no currículo.

Roda automaticamente a cada push via GitHub Actions (`.github/workflows/backend-ci.yml`).

## Como o algoritmo de geração funciona

`escola/services/scheduler.py` é a mesma estratégia validada no protótipo em JS:
tentativas repetidas (até 400) de alocação gulosa em ordem aleatória, respeitando:

- uma turma não pode ter duas aulas no mesmo horário,
- um professor não pode dar aula em duas turmas no mesmo horário,
- um professor não pode dar aula em um horário marcado como indisponível,
- a mesma disciplina evita se repetir no mesmo dia para a mesma turma (quando possível).

Antes de persistir, `views.gerar_grade_view` roda `validar_sem_conflitos` como
segunda checagem — se por algum motivo o resultado tiver conflito, a gravação é
abortada e a API responde 500 em vez de salvar dado inconsistente.

## Estrutura

```
contas/                 # autenticação (registro, login/JWT, endpoint /eu/)
escola/
  models.py            # Configuracao, Disciplina, Professor, Indisponibilidade,
                        # Turma, ItemCurriculo, GradeGerada, AulaAlocada
  serializers.py
  views.py              # ViewSets + endpoints de configuração/geração
  urls.py
  admin.py              # tudo administrável em /admin
  services/scheduler.py # motor de geração (puro Python, sem dependência do Django)
  management/commands/seed_demo.py
  tests/
contas/tests/
```

## Antes de colocar em produção

- Gere uma `SECRET_KEY` nova e exclusiva de produção (nunca reaproveite a de dev).
- `DEBUG=False` e `ALLOWED_HOSTS` com o domínio real no `.env` de produção.
- Troque SQLite por PostgreSQL (`DATABASES` em `config/settings.py`).
- Sirva atrás de HTTPS — `SECURE_SSL_REDIRECT` já liga automaticamente quando `DEBUG=False`.
- Considere `django-axes` ou similar se quiser bloqueio de conta além do rate limit por IP.

