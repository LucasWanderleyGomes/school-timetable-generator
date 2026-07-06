import { useState, useEffect, useMemo, Fragment } from "react";
import {
  Plus, Trash2, Sparkles, AlertTriangle, CheckCircle2, Printer,
  Users, BookOpen, CalendarDays, School, ChevronRight, X, Loader2, WifiOff
} from "lucide-react";
import { api } from "./api";

/* ---------------------------------- tokens ---------------------------------- */

const C = {
  bg: "#EEF1F6",
  panel: "#FFFFFF",
  panelAlt: "#F6F8FB",
  ink: "#1C2B3A",
  inkSoft: "#5A6B7C",
  inkFaint: "#8FA0B3",
  line: "#D6DEE8",
  lineSoft: "#E6EBF2",
  primary: "#2F6F5E",
  primaryDark: "#204C40",
  primaryBg: "#E7F2EE",
  amber: "#B5651D",
  amberBg: "#FBEEE2",
  dangerBg: "#F7E7E2",
  danger: "#9C4F2F",
};

const SERIF = '"Iowan Old Style", "Palatino Linotype", Georgia, serif';
const SANS = 'ui-sans-serif, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", "IBM Plex Mono", Menlo, monospace';

const PALETA = ["#2F6F5E", "#B5651D", "#5B5EA6", "#3E7CB1", "#4F7942", "#9C4F4F", "#8A6E4B", "#6B4C7A"];

const draftId = () => `draft-${Math.random().toString(36).slice(2, 9)}`;
const isDraft = (id) => typeof id === "string" && id.startsWith("draft-");

/* ------------------------------------ UI bits ------------------------------------ */

function StepTab({ n, label, icon: Icon, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-left w-full transition-colors"
      style={{ background: active ? C.primaryBg : "transparent", color: active ? C.primaryDark : C.inkSoft }}
    >
      <span
        className="flex items-center justify-center rounded-full shrink-0"
        style={{
          width: 22, height: 22, fontSize: 11, fontFamily: MONO,
          background: active ? C.primary : C.lineSoft,
          color: active ? "#fff" : C.inkFaint,
        }}
      >
        {n}
      </span>
      <span className="text-sm font-medium truncate">{label}</span>
      <Icon size={14} className="ml-auto shrink-0" style={{ opacity: active ? 1 : 0.5 }} />
    </button>
  );
}

function FieldLabel({ children }) {
  return (
    <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: C.inkFaint, letterSpacing: "0.06em" }}>
      {children}
    </label>
  );
}

function TextInput(props) {
  return (
    <input
      {...props}
      className={"w-full px-3 py-2 rounded-md text-sm outline-none transition-shadow " + (props.className || "")}
      style={{ border: `1px solid ${C.line}`, background: "#fff", color: C.ink, ...(props.style || {}) }}
      onFocus={(e) => (e.target.style.boxShadow = `0 0 0 3px ${C.primaryBg}`)}
      onBlur={(e) => {
        e.target.style.boxShadow = "none";
        if (props.onBlur) props.onBlur(e);
      }}
    />
  );
}

function Select(props) {
  return (
    <select
      {...props}
      className={"w-full px-3 py-2 rounded-md text-sm outline-none " + (props.className || "")}
      style={{ border: `1px solid ${C.line}`, background: "#fff", color: C.ink, ...(props.style || {}) }}
    >
      {props.children}
    </select>
  );
}

function IconBtn({ onClick, title, children, tone = "ghost" }) {
  const tones = { ghost: { color: C.inkFaint, background: "transparent" }, danger: { color: C.danger, background: "transparent" } };
  return (
    <button onClick={onClick} title={title} className="p-1.5 rounded-md hover:opacity-70 transition-opacity" style={tones[tone]}>
      {children}
    </button>
  );
}

function Panel({ children, style }) {
  return (
    <div className="rounded-xl" style={{ background: C.panel, border: `1px solid ${C.lineSoft}`, ...style }}>
      {children}
    </div>
  );
}

function EmptyHint({ text }) {
  return (
    <div className="text-sm py-6 text-center rounded-lg" style={{ color: C.inkFaint, background: C.panelAlt }}>
      {text}
    </div>
  );
}

function StatusBanner({ tone, icon: Icon, title, text }) {
  const bg = tone === "success" ? C.primaryBg : C.dangerBg;
  const fg = tone === "success" ? C.primaryDark : C.danger;
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg" style={{ background: bg }}>
      <Icon size={18} style={{ color: fg, marginTop: 1 }} className="shrink-0" />
      <div>
        <div className="text-sm font-semibold" style={{ color: fg }}>{title}</div>
        <div className="text-sm" style={{ color: C.inkSoft }}>{text}</div>
      </div>
    </div>
  );
}

function MiniIndisponibilidadeGrid({ config, value, onToggle }) {
  return (
    <div className="inline-block rounded-md overflow-hidden" style={{ border: `1px solid ${C.line}` }}>
      <div className="grid" style={{ gridTemplateColumns: `60px repeat(${config.dias.length}, 40px)` }}>
        <div style={{ background: C.panel }} />
        {config.dias.map((d) => (
          <div key={d} className="text-center py-1 text-[10px] font-semibold" style={{ background: C.panel, color: C.inkFaint, fontFamily: MONO }}>
            {d}
          </div>
        ))}
        {Array.from({ length: config.periodos_por_dia }).map((_, p) => (
          <Fragment key={p}>
            <div className="text-[10px] px-1.5 py-1 flex items-center" style={{ color: C.inkFaint, fontFamily: MONO, background: C.panel }}>
              {p + 1}ª aula
            </div>
            {config.dias.map((_, d) => {
              const key = `${d}-${p}`;
              const marcado = value.includes(key);
              return (
                <button
                  key={key}
                  onClick={() => onToggle(key)}
                  style={{ height: 24, background: marcado ? C.danger : "#fff", borderTop: `1px solid ${C.lineSoft}`, borderLeft: `1px solid ${C.lineSoft}` }}
                />
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

function GradeTable({ config, lookup, modo }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse" style={{ minWidth: 560 }}>
        <thead>
          <tr>
            <th className="text-left text-[11px] font-semibold px-2 py-2" style={{ color: C.inkFaint, fontFamily: MONO, width: 90 }}></th>
            {config.dias.map((d) => (
              <th key={d} className="text-center text-xs font-semibold px-2 py-2" style={{ color: C.inkSoft, borderBottom: `1px solid ${C.line}` }}>
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: config.periodos_por_dia }).map((_, p) => (
            <tr key={p}>
              <td className="text-[11px] px-2 py-2 align-top" style={{ color: C.inkFaint, fontFamily: MONO, borderTop: `1px solid ${C.lineSoft}` }}>
                {p + 1}ª aula
              </td>
              {config.dias.map((_, d) => {
                const entry = lookup[`${d}-${p}`];
                return (
                  <td key={d} className="p-1 align-top" style={{ borderTop: `1px solid ${C.lineSoft}` }}>
                    {entry ? (
                      <div className="rounded-md px-2 py-1.5" style={{ background: "#fff", borderLeft: `3px solid ${entry.disciplina_cor || C.inkFaint}`, boxShadow: "0 1px 2px rgba(28,43,58,0.06)" }}>
                        <div className="text-xs font-semibold truncate" style={{ color: C.ink }}>{entry.disciplina_nome}</div>
                        <div className="text-[11px] truncate" style={{ color: C.inkFaint }}>
                          {modo === "turma" ? entry.professor_nome : entry.turma_nome}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-md px-2 py-1.5 text-[11px]" style={{ color: C.inkFaint, background: C.panelAlt }}>livre</div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* -------------------------------------- App -------------------------------------- */

export default function GeradorGradeHoraria() {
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
      // só cria no back-end quando disciplina e professor já estão escolhidos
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

    // linha já persistida: atualiza no back-end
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

  /* ---------- grid lookup para visualização ---------- */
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

      <div className="px-6 pt-8 pb-5 no-print" style={{ borderBottom: `1px solid ${C.lineSoft}` }}>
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
          {/* -------- passo 1: configuração -------- */}
          {step === 1 && (
            <Panel style={{ padding: 24 }}>
              <h2 className="text-base font-semibold mb-4">Estrutura da semana letiva</h2>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <FieldLabel>Aulas por dia</FieldLabel>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setPeriodos(config.periodos_por_dia - 1)} className="w-8 h-8 rounded-md text-sm font-medium" style={{ border: `1px solid ${C.line}`, color: C.ink }}>−</button>
                    <span style={{ fontFamily: MONO, fontSize: 18, width: 32, textAlign: "center" }}>{config.periodos_por_dia}</span>
                    <button onClick={() => setPeriodos(config.periodos_por_dia + 1)} className="w-8 h-8 rounded-md text-sm font-medium" style={{ border: `1px solid ${C.line}`, color: C.ink }}>+</button>
                  </div>
                </div>
                <div>
                  <FieldLabel>Dias letivos</FieldLabel>
                  <div className="flex flex-wrap gap-1.5">
                    {["Seg", "Ter", "Qua", "Qui", "Sex"].map((d) => (
                      <span key={d} className="px-2.5 py-1.5 rounded-md text-xs" style={{ background: C.panelAlt, color: C.inkSoft }}>{d}</span>
                    ))}
                    <button
                      onClick={toggleSabado}
                      className="px-2.5 py-1.5 rounded-md text-xs font-medium"
                      style={{ background: config.dias.includes("Sáb") ? C.primaryBg : "transparent", color: config.dias.includes("Sáb") ? C.primaryDark : C.inkFaint, border: `1px dashed ${C.line}` }}
                    >
                      {config.dias.includes("Sáb") ? "✓ Sáb" : "+ Sáb"}
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-5 flex items-center gap-2 text-sm" style={{ borderTop: `1px solid ${C.lineSoft}`, color: C.inkSoft }}>
                <span style={{ fontFamily: MONO, background: C.panelAlt, padding: "2px 8px", borderRadius: 6 }}>{config.dias.length} dias × {config.periodos_por_dia} aulas</span>
                <span>= até {capacidade} aulas por turma na semana</span>
              </div>
              <button onClick={() => setStep(2)} className="mt-6 flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium text-white" style={{ background: C.primary }}>
                Continuar <ChevronRight size={15} />
              </button>
            </Panel>
          )}

          {/* -------- passo 2: disciplinas -------- */}
          {step === 2 && (
            <Panel style={{ padding: 24 }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold">Disciplinas</h2>
                <button onClick={addDisciplina} className="flex items-center gap-1 text-sm font-medium px-3 py-1.5 rounded-md" style={{ background: C.primaryBg, color: C.primaryDark }}>
                  <Plus size={14} /> Nova disciplina
                </button>
              </div>
              {disciplinas.length === 0 && <EmptyHint text="Nenhuma disciplina cadastrada ainda." />}
              <div className="flex flex-col gap-2">
                {disciplinas.map((d) => (
                  <div key={d.id} className="flex items-center gap-2 p-2 rounded-lg" style={{ background: C.panelAlt }}>
                    <div className="flex gap-1">
                      {PALETA.map((cor) => (
                        <button key={cor} onClick={() => { updateDisciplinaLocal(d.id, { cor }); persistDisciplina(d.id, { cor }); }} className="w-5 h-5 rounded-full shrink-0" style={{ background: cor, outline: d.cor === cor ? `2px solid ${C.ink}` : "none", outlineOffset: 2 }} />
                      ))}
                    </div>
                    <TextInput
                      placeholder="Nome da disciplina"
                      value={d.nome}
                      onChange={(e) => updateDisciplinaLocal(d.id, { nome: e.target.value })}
                      onBlur={() => persistDisciplina(d.id, { nome: d.nome })}
                      style={{ maxWidth: 260 }}
                    />
                    <IconBtn tone="danger" title="Remover" onClick={() => removeDisciplina(d.id)}><Trash2 size={15} /></IconBtn>
                  </div>
                ))}
              </div>
              <button onClick={() => setStep(3)} className="mt-6 flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium text-white" style={{ background: C.primary }}>
                Continuar <ChevronRight size={15} />
              </button>
            </Panel>
          )}

          {/* -------- passo 3: professores -------- */}
          {step === 3 && (
            <Panel style={{ padding: 24 }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold">Professores</h2>
                <button onClick={addProfessor} className="flex items-center gap-1 text-sm font-medium px-3 py-1.5 rounded-md" style={{ background: C.primaryBg, color: C.primaryDark }}>
                  <Plus size={14} /> Novo professor
                </button>
              </div>
              {professores.length === 0 && <EmptyHint text="Nenhum professor cadastrado ainda." />}
              <div className="flex flex-col gap-3">
                {professores.map((p) => (
                  <div key={p.id} className="rounded-lg p-3" style={{ background: C.panelAlt }}>
                    <div className="flex items-center gap-2">
                      <TextInput
                        placeholder="Nome do professor"
                        value={p.nome}
                        onChange={(e) => updateProfessorLocal(p.id, { nome: e.target.value })}
                        onBlur={() => persistProfessorNome(p.id, p.nome)}
                        style={{ maxWidth: 260 }}
                      />
                      <button onClick={() => setProfExpandidoId(profExpandidoId === p.id ? null : p.id)} className="text-xs font-medium px-2.5 py-1.5 rounded-md" style={{ color: C.inkSoft, border: `1px solid ${C.line}` }}>
                        {profExpandidoId === p.id ? "Ocultar indisponibilidade" : "Definir indisponibilidade"}
                      </button>
                      <IconBtn tone="danger" title="Remover" onClick={() => removeProfessor(p.id)}><Trash2 size={15} /></IconBtn>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {disciplinas.length === 0 && <span className="text-xs" style={{ color: C.inkFaint }}>Cadastre disciplinas primeiro.</span>}
                      {disciplinas.map((d) => {
                        const marcado = p.disciplinaIds.includes(d.id);
                        return (
                          <button key={d.id} onClick={() => toggleProfessorDisciplina(p.id, d.id)} className="px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5" style={{ background: marcado ? d.cor : "#fff", color: marcado ? "#fff" : C.inkSoft, border: `1px solid ${marcado ? d.cor : C.line}` }}>
                            {d.nome || "sem nome"}
                          </button>
                        );
                      })}
                    </div>

                    {profExpandidoId === p.id && (
                      <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${C.lineSoft}` }}>
                        <FieldLabel>Clique nos horários em que este professor NÃO pode dar aula</FieldLabel>
                        <MiniIndisponibilidadeGrid config={config} value={p.indisponivel} onToggle={(key) => toggleIndisponivel(p.id, key)} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <button onClick={() => setStep(4)} className="mt-6 flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium text-white" style={{ background: C.primary }}>
                Continuar <ChevronRight size={15} />
              </button>
            </Panel>
          )}

          {/* -------- passo 4: turmas & currículo -------- */}
          {step === 4 && (
            <Panel style={{ padding: 24 }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold">Turmas</h2>
                <button onClick={addTurma} className="flex items-center gap-1 text-sm font-medium px-3 py-1.5 rounded-md" style={{ background: C.primaryBg, color: C.primaryDark }}>
                  <Plus size={14} /> Nova turma
                </button>
              </div>

              {turmas.length === 0 && <EmptyHint text="Nenhuma turma cadastrada ainda." />}

              <div className="flex flex-wrap gap-2 mb-5">
                {turmas.map((t) => (
                  <button key={t.id} onClick={() => setTurmaAtivaId(t.id)} className="px-3 py-1.5 rounded-full text-sm font-medium" style={{ background: turmaAtivaId === t.id ? C.ink : C.panelAlt, color: turmaAtivaId === t.id ? "#fff" : C.inkSoft }}>
                    {t.nome || "sem nome"}
                  </button>
                ))}
              </div>

              {turmaAtiva && (
                <div className="rounded-lg p-4" style={{ background: C.panelAlt }}>
                  <div className="flex items-center gap-2 mb-4">
                    <TextInput
                      placeholder="Nome da turma (ex: 6º Ano A)"
                      value={turmaAtiva.nome}
                      onChange={(e) => updateTurmaLocal(turmaAtiva.id, e.target.value)}
                      onBlur={() => persistTurma(turmaAtiva.id, turmaAtiva.nome)}
                      style={{ maxWidth: 260 }}
                    />
                    <IconBtn tone="danger" title="Remover turma" onClick={() => removeTurma(turmaAtiva.id)}><Trash2 size={15} /></IconBtn>
                  </div>

                  <FieldLabel>Currículo semanal</FieldLabel>
                  <div className="flex flex-col gap-2">
                    {(curriculo[turmaAtiva.id] || []).map((row) => {
                      const professoresAptos = professores.filter((p) => p.disciplinaIds.includes(row.disciplinaId));
                      return (
                        <div key={row.id} className="flex items-center gap-2">
                          <Select value={row.disciplinaId} onChange={(e) => updateLinhaCurriculo(turmaAtiva.id, row.id, { disciplinaId: Number(e.target.value), professorId: "" })} style={{ maxWidth: 200 }}>
                            <option value="">Disciplina…</option>
                            {disciplinas.map((d) => (<option key={d.id} value={d.id}>{d.nome || "sem nome"}</option>))}
                          </Select>
                          <Select value={row.professorId} onChange={(e) => updateLinhaCurriculo(turmaAtiva.id, row.id, { professorId: Number(e.target.value) })} style={{ maxWidth: 200 }} disabled={!row.disciplinaId}>
                            <option value="">Professor…</option>
                            {professoresAptos.map((p) => (<option key={p.id} value={p.id}>{p.nome || "sem nome"}</option>))}
                          </Select>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={1}
                              max={20}
                              value={row.aulas}
                              onChange={(e) => updateLinhaCurriculo(turmaAtiva.id, row.id, { aulas: Number(e.target.value) })}
                              className="w-16 px-2 py-2 rounded-md text-sm text-center outline-none"
                              style={{ border: `1px solid ${C.line}`, fontFamily: MONO }}
                            />
                            <span className="text-xs" style={{ color: C.inkFaint }}>aulas/sem.</span>
                          </div>
                          <IconBtn tone="danger" title="Remover" onClick={() => removeLinhaCurriculo(turmaAtiva.id, row.id)}><X size={15} /></IconBtn>
                        </div>
                      );
                    })}
                  </div>
                  <button onClick={() => addLinhaCurriculo(turmaAtiva.id)} className="mt-3 flex items-center gap-1 text-xs font-medium" style={{ color: C.primary }}>
                    <Plus size={13} /> Adicionar disciplina ao currículo
                  </button>

                  <div className="mt-4 pt-3 text-xs flex items-center gap-2" style={{ borderTop: `1px solid ${C.lineSoft}`, color: totalAulasTurma(turmaAtiva.id) > capacidade ? C.danger : C.inkSoft }}>
                    <span style={{ fontFamily: MONO }}>{totalAulasTurma(turmaAtiva.id)} / {capacidade} aulas usadas</span>
                    {totalAulasTurma(turmaAtiva.id) > capacidade && <span>— excede a capacidade semanal, reduza aulas ou aumente dias/períodos.</span>}
                  </div>
                </div>
              )}

              <button onClick={rodarGeracao} disabled={gerando || turmas.length === 0} className="mt-6 flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium text-white disabled:opacity-50" style={{ background: C.primary }}>
                <Sparkles size={15} /> {gerando ? "Gerando…" : "Gerar grade automaticamente"}
              </button>
            </Panel>
          )}

          {/* -------- passo 5: resultado -------- */}
          {step === 5 && (
            <div className="flex flex-col gap-4">
              {!resultado && (
                <Panel style={{ padding: 24 }}>
                  <EmptyHint text="Ainda não há grade gerada. Volte ao passo 4 e clique em “Gerar grade automaticamente”." />
                </Panel>
              )}

              {resultado && (
                <>
                  <Panel style={{ padding: "16px 20px" }}>
                    {resultado.sucesso ? (
                      <StatusBanner tone="success" icon={CheckCircle2} title="Grade gerada sem conflitos" text={`${resultado.aulas.length} aulas alocadas · nenhum professor ou turma com choque de horário.`} />
                    ) : (
                      <StatusBanner tone="danger" icon={AlertTriangle} title={`${resultado.aulas_nao_alocadas?.length || 0} aula(s) não coube(ram) na grade`} text="Aumente os dias ou aulas por dia, reduza a carga horária, ou revise a disponibilidade dos professores." />
                    )}
                  </Panel>

                  {!resultado.sucesso && resultado.aulas_nao_alocadas?.length > 0 && (
                    <Panel style={{ padding: 16 }}>
                      <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: C.inkFaint }}>Não alocadas</div>
                      <div className="flex flex-col gap-1">
                        {resultado.aulas_nao_alocadas.map((f, i) => (
                          <div key={i} className="text-sm flex items-center gap-2" style={{ color: C.inkSoft }}>
                            <span style={{ width: 8, height: 8, borderRadius: 99, background: discById(f.disciplina_id)?.cor || C.inkFaint }} />
                            {turmaById(f.turma_id)?.nome} — {discById(f.disciplina_id)?.nome} ({profById(f.professor_id)?.nome})
                          </div>
                        ))}
                      </div>
                    </Panel>
                  )}

                  <div className="flex items-center gap-2 no-print">
                    <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: C.inkFaint }}>Ver por</span>
                    <div className="flex rounded-md overflow-hidden" style={{ border: `1px solid ${C.line}` }}>
                      <button onClick={() => setVisualizacao({ modo: "turma", id: turmas[0]?.id })} className="px-3 py-1.5 text-sm font-medium" style={{ background: visualizacao.modo === "turma" ? C.ink : "#fff", color: visualizacao.modo === "turma" ? "#fff" : C.inkSoft }}>Turma</button>
                      <button onClick={() => setVisualizacao({ modo: "professor", id: professores[0]?.id })} className="px-3 py-1.5 text-sm font-medium" style={{ background: visualizacao.modo === "professor" ? C.ink : "#fff", color: visualizacao.modo === "professor" ? "#fff" : C.inkSoft }}>Professor</button>
                    </div>
                    <Select value={visualizacao.id || ""} onChange={(e) => setVisualizacao((v) => ({ ...v, id: Number(e.target.value) }))} style={{ maxWidth: 220 }}>
                      {(visualizacao.modo === "turma" ? turmas : professores).map((x) => (<option key={x.id} value={x.id}>{x.nome || "sem nome"}</option>))}
                    </Select>
                    <button onClick={() => window.print()} className="ml-auto flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-md" style={{ border: `1px solid ${C.line}`, color: C.inkSoft }}>
                      <Printer size={14} /> Imprimir
                    </button>
                  </div>

                  <Panel style={{ padding: 20 }}>
                    <div className="print-only-grid">
                      <div className="mb-3" style={{ fontFamily: SERIF, fontSize: 17, fontWeight: 600 }}>
                        {visualizacao.modo === "turma" ? turmaById(visualizacao.id)?.nome : profById(visualizacao.id)?.nome}
                      </div>
                      <GradeTable config={config} lookup={gradeLookup} modo={visualizacao.modo} />
                    </div>
                  </Panel>

                  <div className="flex flex-wrap gap-3 no-print">
                    {disciplinas.map((d) => (
                      <div key={d.id} className="flex items-center gap-1.5 text-xs" style={{ color: C.inkSoft }}>
                        <span style={{ width: 9, height: 9, borderRadius: 3, background: d.cor }} />
                        {d.nome}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
