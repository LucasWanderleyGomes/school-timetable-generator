import { useState, useEffect, useMemo } from "react";
import { Sparkles, AlertTriangle, Users, BookOpen, CalendarDays, School, Loader2, WifiOff, LogOut } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../auth/AuthContext";
import { C, SERIF, SANS, MONO, PALETA, draftId, isDraft } from "./tokens";
import { StepTab, StatusBanner } from "./ui";
import { StepConfiguracao } from "./StepConfiguracao";
import { StepDisciplinas } from "./StepDisciplinas";
import { StepProfessores } from "./StepProfessores";
import { StepTurmasCurriculo } from "./StepTurmasCurriculo";
import { StepResultado } from "./StepResultado";

export default function GeradorGradeHoraria() {
  const { usuario, logout } = useAuth();

  const [carregando, setCarregando] = useState(true);
  const [erroConexao, setErroConexao] = useState(null);
  const [aviso, setAviso] = useState(null);

  const [config, setConfig] = useState({ dias: ["Seg", "Ter", "Qua", "Qui", "Sex"], periodos_por_dia: 6 });
  const [disciplinas, setDisciplinas] = useState([]);
  const [professores, setProfessores] = useState([]);
  const [turmas, setTurmas] = useState([]);
  const [curriculo, setCurriculo] = useState({});

  const [step, setStep] = useState(1);
  const [turmaAtivaId, setTurmaAtivaId] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [gerando, setGerando] = useState(false);
  const [visualizacao, setVisualizacao] = useState({ modo: "turma", id: null });
  const [profExpandidoId, setProfExpandidoId] = useState(null);

  const turmaAtiva = turmas.find((t) => t.id === turmaAtivaId) || turmas[0];

  const mostrarErro = (e) => setAviso({ tipo: "erro", texto: e.message || "Falha ao comunicar com a API." });

  /* ---------- carga inicial ---------- */
  useEffect(() => {
    (async () => {
      try {
        setCarregando(true);
        const [cfg, discs, profs, turmasList] = await Promise.all([
          api.getConfiguracao(), api.listDisciplinas(), api.listProfessores(), api.listTurmas(),
        ]);
        setConfig(cfg);
        setDisciplinas(discs);
        setProfessores(
          profs.map((p) => ({
            ...p,
            disciplinaIds: p.disciplinas,
            indisponivel: p.indisponibilidades.map((i) => `${i.dia}-${i.periodo}`),
          }))
        );
        setTurmas(turmasList);

        const curriculoEntries = await Promise.all(
          turmasList.map((t) =>
            api.listCurriculo(t.id).then((rows) => [
              t.id,
              rows.map((r) => ({ id: r.id, disciplinaId: r.disciplina, professorId: r.professor, aulas: r.aulas_por_semana })),
            ])
          )
        );
        setCurriculo(Object.fromEntries(curriculoEntries));

        if (turmasList[0]) {
          setTurmaAtivaId(turmasList[0].id);
          setVisualizacao({ modo: "turma", id: turmasList[0].id });
        }

        try {
          const ultima = await api.getUltimaGrade();
          setResultado(ultima);
        } catch {
          /* ainda não existe grade gerada — tudo bem */
        }
      } catch (e) {
        setErroConexao(
          "Não foi possível conectar à API em http://localhost:8000. Confira se o backend Django está rodando (python manage.py runserver)."
        );
      } finally {
        setCarregando(false);
      }
    })();
  }, []);

  /* ---------- configuração ---------- */
  const persistConfig = async (patch) => {
    const novo = { ...config, ...patch };
    setConfig(novo);
    try {
      await api.updateConfiguracao(patch);
    } catch (e) {
      mostrarErro(e);
    }
  };
  const toggleSabado = () => {
    const tem = config.dias.includes("Sáb");
    persistConfig({ dias: tem ? config.dias.filter((d) => d !== "Sáb") : [...config.dias, "Sáb"] });
  };
  const setPeriodos = (n) => persistConfig({ periodos_por_dia: Math.max(1, Math.min(10, n)) });

  /* ---------- disciplinas ---------- */
  const addDisciplina = async () => {
    const cor = PALETA[disciplinas.length % PALETA.length];
    try {
      const nova = await api.createDisciplina({ nome: "Nova disciplina", cor });
      setDisciplinas((ds) => [...ds, nova]);
    } catch (e) {
      mostrarErro(e);
    }
  };
  const updateDisciplinaLocal = (id, patch) => setDisciplinas((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  const persistDisciplina = async (id, patch) => {
    try {
      await api.updateDisciplina(id, patch);
    } catch (e) {
      mostrarErro(e);
    }
  };
  const removeDisciplina = async (id) => {
    try {
      await api.deleteDisciplina(id);
      setDisciplinas((ds) => ds.filter((d) => d.id !== id));
      setProfessores((ps) => ps.map((p) => ({ ...p, disciplinaIds: p.disciplinaIds.filter((x) => x !== id) })));
      setCurriculo((cu) => {
        const novo = {};
        Object.entries(cu).forEach(([tid, rows]) => (novo[tid] = rows.filter((r) => r.disciplinaId !== id)));
        return novo;
      });
    } catch (e) {
      mostrarErro(e);
    }
  };

  /* ---------- professores ---------- */
  const addProfessor = async () => {
    try {
      const novo = await api.createProfessor({ nome: "Novo professor", disciplinas: [], indisponibilidades: [] });
      setProfessores((ps) => [...ps, { ...novo, disciplinaIds: [], indisponivel: [] }]);
    } catch (e) {
      mostrarErro(e);
    }
  };
  const updateProfessorLocal = (id, patch) => setProfessores((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const persistProfessorNome = async (id, nome) => {
    try {
      await api.updateProfessor(id, { nome });
    } catch (e) {
      mostrarErro(e);
    }
  };
  const removeProfessor = async (id) => {
    try {
      await api.deleteProfessor(id);
      setProfessores((ps) => ps.filter((p) => p.id !== id));
      setCurriculo((cu) => {
        const novo = {};
        Object.entries(cu).forEach(([tid, rows]) => (novo[tid] = rows.map((r) => (r.professorId === id ? { ...r, professorId: "" } : r))));
        return novo;
      });
    } catch (e) {
      mostrarErro(e);
    }
  };
  const toggleProfessorDisciplina = async (profId, discId) => {
    const prof = professores.find((p) => p.id === profId);
    const tem = prof.disciplinaIds.includes(discId);
    const novasDisciplinas = tem ? prof.disciplinaIds.filter((x) => x !== discId) : [...prof.disciplinaIds, discId];
    updateProfessorLocal(profId, { disciplinaIds: novasDisciplinas });
    try {
      await api.updateProfessor(profId, { disciplinas: novasDisciplinas });
    } catch (e) {
      mostrarErro(e);
    }
  };
  const toggleIndisponivel = async (profId, key) => {
    const prof = professores.find((p) => p.id === profId);
    const tem = prof.indisponivel.includes(key);
    const novaLista = tem ? prof.indisponivel.filter((x) => x !== key) : [...prof.indisponivel, key];
    updateProfessorLocal(profId, { indisponivel: novaLista });
    try {
      await api.updateProfessor(profId, {
        indisponibilidades: novaLista.map((k) => {
          const [dia, periodo] = k.split("-").map(Number);
          return { dia, periodo };
        }),
      });
    } catch (e) {
      mostrarErro(e);
    }
  };

  /* ---------- turmas & currículo ---------- */
  const addTurma = async () => {
    try {
      const nova = await api.createTurma({ nome: "Nova turma" });
      setTurmas((ts) => [...ts, nova]);
      setCurriculo((cu) => ({ ...cu, [nova.id]: [] }));
      setTurmaAtivaId(nova.id);
    } catch (e) {
      mostrarErro(e);
    }
  };
  const updateTurmaLocal = (id, nome) => setTurmas((ts) => ts.map((t) => (t.id === id ? { ...t, nome } : t)));
  const persistTurma = async (id, nome) => {
    try {
      await api.updateTurma(id, { nome });
    } catch (e) {
      mostrarErro(e);
    }
  };
  const removeTurma = async (id) => {
    try {
      await api.deleteTurma(id);
      setTurmas((ts) => ts.filter((t) => t.id !== id));
      setCurriculo((cu) => {
        const novo = { ...cu };
        delete novo[id];
        return novo;
      });
      if (turmaAtivaId === id) setTurmaAtivaId((turmas.find((t) => t.id !== id) || {}).id || null);
    } catch (e) {
      mostrarErro(e);
    }
  };

  const addLinhaCurriculo = (turmaId) => {
    setCurriculo((cu) => ({ ...cu, [turmaId]: [...(cu[turmaId] || []), { id: draftId(), disciplinaId: "", aulas: 2, professorId: "" }] }));
  };

  const updateLinhaCurriculo = async (turmaId, rowId, patch) => {
    setCurriculo((cu) => ({ ...cu, [turmaId]: (cu[turmaId] || []).map((r) => (r.id === rowId ? { ...r, ...patch } : r)) }));

    const linhaAtual = { ...(curriculo[turmaId] || []).find((r) => r.id === rowId), ...patch };

    if (isDraft(rowId)) {
      if (linhaAtual.disciplinaId && linhaAtual.professorId) {
        try {
          const criado = await api.createItemCurriculo({
            turma: turmaId,
            disciplina: linhaAtual.disciplinaId,
            professor: linhaAtual.professorId,
            aulas_por_semana: linhaAtual.aulas || 2,
          });
          setCurriculo((cu) => ({
            ...cu,
            [turmaId]: (cu[turmaId] || []).map((r) =>
              r.id === rowId ? { id: criado.id, disciplinaId: criado.disciplina, professorId: criado.professor, aulas: criado.aulas_por_semana } : r
            ),
          }));
        } catch (e) {
          mostrarErro(e);
        }
      }
      return;
    }

    try {
      const body = {};
      if ("disciplinaId" in patch) body.disciplina = patch.disciplinaId;
      if ("professorId" in patch) body.professor = patch.professorId;
      if ("aulas" in patch) body.aulas_por_semana = patch.aulas;
      await api.updateItemCurriculo(rowId, body);
    } catch (e) {
      mostrarErro(e);
    }
  };

  const removeLinhaCurriculo = async (turmaId, rowId) => {
    setCurriculo((cu) => ({ ...cu, [turmaId]: (cu[turmaId] || []).filter((r) => r.id !== rowId) }));
    if (!isDraft(rowId)) {
      try {
        await api.deleteItemCurriculo(rowId);
      } catch (e) {
        mostrarErro(e);
      }
    }
  };

  /* ---------- geração ---------- */
  const capacidade = config.dias.length * config.periodos_por_dia;
  const totalAulasTurma = (turmaId) => (curriculo[turmaId] || []).reduce((s, r) => s + (Number(r.aulas) || 0), 0);

  const rodarGeracao = async () => {
    setGerando(true);
    setAviso(null);
    try {
      const grade = await api.gerarGrade();
      setResultado(grade);
      setStep(5);
      if (turmas[0]) setVisualizacao({ modo: "turma", id: turmas[0].id });
    } catch (e) {
      mostrarErro(e);
    } finally {
      setGerando(false);
    }
  };

  const discById = (id) => disciplinas.find((d) => d.id === id);
  const profById = (id) => professores.find((p) => p.id === id);
  const turmaById = (id) => turmas.find((t) => t.id === id);

  const gradeLookup = useMemo(() => {
    if (!resultado || !resultado.aulas) return {};
    const map = {};
    resultado.aulas.forEach((a) => {
      const key = visualizacao.modo === "turma" ? a.turma : a.professor;
      if (key !== visualizacao.id) return;
      map[`${a.dia}-${a.periodo}`] = a;
    });
    return map;
  }, [resultado, visualizacao]);

  const steps = [
    { n: 1, label: "Configuração", icon: CalendarDays },
    { n: 2, label: "Disciplinas", icon: BookOpen },
    { n: 3, label: "Professores", icon: Users },
    { n: 4, label: "Turmas & Currículo", icon: School },
    { n: 5, label: "Gerar grade", icon: Sparkles },
  ];

  if (carregando) {
    return (
      <div style={{ background: C.bg, minHeight: "100%", fontFamily: SANS }} className="w-full flex items-center justify-center py-24">
        <div className="flex items-center gap-2 text-sm" style={{ color: C.inkSoft }}>
          <Loader2 size={16} className="animate-spin" /> Carregando dados da API…
        </div>
      </div>
    );
  }

  if (erroConexao) {
    return (
      <div style={{ background: C.bg, minHeight: "100%", fontFamily: SANS }} className="w-full flex items-center justify-center py-24 px-6">
        <div className="max-w-md">
          <StatusBanner tone="danger" icon={WifiOff} title="Sem conexão com o back-end" text={erroConexao} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: C.bg, minHeight: "100%", fontFamily: SANS, color: C.ink }} className="w-full">
      <style>{`
        @media print { .no-print { display: none !important; } .print-only-grid { break-inside: avoid; } }
      `}</style>

      <div className="px-6 pt-8 pb-5 no-print flex items-center justify-between" style={{ borderBottom: `1px solid ${C.lineSoft}` }}>
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex items-center justify-center rounded-lg shrink-0" style={{ width: 34, height: 34, background: C.primary, color: "#fff" }}>
              <CalendarDays size={18} />
            </div>
            <h1 style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 600, letterSpacing: "-0.01em" }}>Grade Horária Escolar</h1>
          </div>
          <p className="text-sm" style={{ color: C.inkSoft, marginLeft: 46 }}>
            Conectado à API em <span style={{ fontFamily: MONO }}>localhost:8000</span> — tudo aqui é salvo no banco de dados.
          </p>
        </div>
        {usuario && (
          <button onClick={logout} className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-md shrink-0" style={{ border: `1px solid ${C.line}`, color: C.inkSoft }}>
            <LogOut size={14} /> Sair ({usuario.username})
          </button>
        )}
      </div>

      {aviso && (
        <div className="px-6 pt-4 no-print">
          <StatusBanner tone="danger" icon={AlertTriangle} title="Algo deu errado" text={aviso.texto} />
        </div>
      )}

      <div className="px-6 py-6 flex gap-6 items-start max-w-[1180px] mx-auto">
        <div className="w-56 shrink-0 no-print flex flex-col gap-1 sticky top-6">
          {steps.map((s) => (
            <StepTab key={s.n} n={s.n} label={s.label} icon={s.icon} active={step === s.n} onClick={() => setStep(s.n)} />
          ))}
        </div>

        <div className="flex-1 min-w-0">
          {step === 1 && (
            <StepConfiguracao config={config} capacidade={capacidade} onSetPeriodos={setPeriodos} onToggleSabado={toggleSabado} onNext={() => setStep(2)} />
          )}

          {step === 2 && (
            <StepDisciplinas disciplinas={disciplinas} onAdd={addDisciplina} onUpdateLocal={updateDisciplinaLocal} onPersist={persistDisciplina} onRemove={removeDisciplina} onNext={() => setStep(3)} />
          )}

          {step === 3 && (
            <StepProfessores
              professores={professores} disciplinas={disciplinas} config={config}
              profExpandidoId={profExpandidoId} setProfExpandidoId={setProfExpandidoId}
              onAdd={addProfessor} onUpdateLocal={updateProfessorLocal} onPersistNome={persistProfessorNome}
              onRemove={removeProfessor} onToggleDisciplina={toggleProfessorDisciplina} onToggleIndisponivel={toggleIndisponivel}
              onNext={() => setStep(4)}
            />
          )}

          {step === 4 && (
            <StepTurmasCurriculo
              turmas={turmas} turmaAtivaId={turmaAtivaId} setTurmaAtivaId={setTurmaAtivaId} turmaAtiva={turmaAtiva}
              curriculo={curriculo} disciplinas={disciplinas} professores={professores} capacidade={capacidade}
              totalAulasTurma={totalAulasTurma} onAddTurma={addTurma} onUpdateTurmaLocal={updateTurmaLocal}
              onPersistTurma={persistTurma} onRemoveTurma={removeTurma} onAddLinha={addLinhaCurriculo}
              onUpdateLinha={updateLinhaCurriculo} onRemoveLinha={removeLinhaCurriculo} gerando={gerando} onGerar={rodarGeracao}
            />
          )}

          {step === 5 && (
            <StepResultado
              resultado={resultado} config={config} turmas={turmas} professores={professores} disciplinas={disciplinas}
              discById={discById} profById={profById} turmaById={turmaById} visualizacao={visualizacao}
              setVisualizacao={setVisualizacao} gradeLookup={gradeLookup}
            />
          )}
        </div>
      </div>
    </div>
  );
}
