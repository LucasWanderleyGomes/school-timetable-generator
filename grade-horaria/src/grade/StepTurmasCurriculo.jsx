import { Plus, Trash2, X, Sparkles } from "lucide-react";
import { C, MONO } from "./tokens";
import { Panel, EmptyHint, TextInput, IconBtn, FieldLabel, Select } from "./ui";

export function StepTurmasCurriculo({
  turmas, turmaAtivaId, setTurmaAtivaId, turmaAtiva, curriculo, disciplinas, professores,
  capacidade, totalAulasTurma, onAddTurma, onUpdateTurmaLocal, onPersistTurma, onRemoveTurma,
  onAddLinha, onUpdateLinha, onRemoveLinha, gerando, onGerar,
}) {
  return (
    <Panel style={{ padding: 24 }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold">Turmas</h2>
        <button onClick={onAddTurma} className="flex items-center gap-1 text-sm font-medium px-3 py-1.5 rounded-md" style={{ background: C.primaryBg, color: C.primaryDark }}>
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
              onChange={(e) => onUpdateTurmaLocal(turmaAtiva.id, e.target.value)}
              onBlur={() => onPersistTurma(turmaAtiva.id, turmaAtiva.nome)}
              style={{ maxWidth: 260 }}
            />
            <IconBtn tone="danger" title="Remover turma" onClick={() => onRemoveTurma(turmaAtiva.id)}><Trash2 size={15} /></IconBtn>
          </div>

          <FieldLabel>Currículo semanal</FieldLabel>
          <div className="flex flex-col gap-2">
            {(curriculo[turmaAtiva.id] || []).map((row) => {
              const professoresAptos = professores.filter((p) => p.disciplinaIds.includes(row.disciplinaId));
              return (
                <div key={row.id} className="flex items-center gap-2">
                  <Select value={row.disciplinaId} onChange={(e) => onUpdateLinha(turmaAtiva.id, row.id, { disciplinaId: Number(e.target.value), professorId: "" })} style={{ maxWidth: 200 }}>
                    <option value="">Disciplina…</option>
                    {disciplinas.map((d) => (<option key={d.id} value={d.id}>{d.nome || "sem nome"}</option>))}
                  </Select>
                  <Select value={row.professorId} onChange={(e) => onUpdateLinha(turmaAtiva.id, row.id, { professorId: Number(e.target.value) })} style={{ maxWidth: 200 }} disabled={!row.disciplinaId}>
                    <option value="">Professor…</option>
                    {professoresAptos.map((p) => (<option key={p.id} value={p.id}>{p.nome || "sem nome"}</option>))}
                  </Select>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={row.aulas}
                      onChange={(e) => onUpdateLinha(turmaAtiva.id, row.id, { aulas: Number(e.target.value) })}
                      className="w-16 px-2 py-2 rounded-md text-sm text-center outline-none"
                      style={{ border: `1px solid ${C.line}`, fontFamily: MONO }}
                    />
                    <span className="text-xs" style={{ color: C.inkFaint }}>aulas/sem.</span>
                  </div>
                  <IconBtn tone="danger" title="Remover" onClick={() => onRemoveLinha(turmaAtiva.id, row.id)}><X size={15} /></IconBtn>
                </div>
              );
            })}
          </div>
          <button onClick={() => onAddLinha(turmaAtiva.id)} className="mt-3 flex items-center gap-1 text-xs font-medium" style={{ color: C.primary }}>
            <Plus size={13} /> Adicionar disciplina ao currículo
          </button>

          <div className="mt-4 pt-3 text-xs flex items-center gap-2" style={{ borderTop: `1px solid ${C.lineSoft}`, color: totalAulasTurma(turmaAtiva.id) > capacidade ? C.danger : C.inkSoft }}>
            <span style={{ fontFamily: MONO }}>{totalAulasTurma(turmaAtiva.id)} / {capacidade} aulas usadas</span>
            {totalAulasTurma(turmaAtiva.id) > capacidade && <span>— excede a capacidade semanal, reduza aulas ou aumente dias/períodos.</span>}
          </div>
        </div>
      )}

      <button onClick={onGerar} disabled={gerando || turmas.length === 0} className="mt-6 flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium text-white disabled:opacity-50" style={{ background: C.primary }}>
        <Sparkles size={15} /> {gerando ? "Gerando…" : "Gerar grade automaticamente"}
      </button>
    </Panel>
  );
}
