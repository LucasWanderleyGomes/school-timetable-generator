import { AlertTriangle, CheckCircle2, Printer } from "lucide-react";
import { C, SERIF } from "./tokens";
import { Panel, EmptyHint, StatusBanner, Select } from "./ui";
import { GradeTable } from "./GradeTable";

export function StepResultado({
  resultado, config, turmas, professores, disciplinas,
  discById, profById, turmaById, visualizacao, setVisualizacao, gradeLookup,
}) {
  if (!resultado) {
    return (
      <Panel style={{ padding: 24 }}>
        <EmptyHint text="Ainda não há grade gerada. Volte ao passo 4 e clique em “Gerar grade automaticamente”." />
      </Panel>
    );
  }

  return (
    <div className="flex flex-col gap-4">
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
    </div>
  );
}
