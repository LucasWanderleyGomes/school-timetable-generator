import { Plus, Trash2, ChevronRight } from "lucide-react";
import { C } from "./tokens";
import { Panel, EmptyHint, TextInput, IconBtn, FieldLabel } from "./ui";
import { MiniIndisponibilidadeGrid } from "./MiniIndisponibilidadeGrid";

export function StepProfessores({
  professores, disciplinas, config, profExpandidoId, setProfExpandidoId,
  onAdd, onUpdateLocal, onPersistNome, onRemove, onToggleDisciplina, onToggleIndisponivel, onNext,
}) {
  return (
    <Panel style={{ padding: 24 }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold">Professores</h2>
        <button onClick={onAdd} className="flex items-center gap-1 text-sm font-medium px-3 py-1.5 rounded-md" style={{ background: C.primaryBg, color: C.primaryDark }}>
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
                onChange={(e) => onUpdateLocal(p.id, { nome: e.target.value })}
                onBlur={() => onPersistNome(p.id, p.nome)}
                style={{ maxWidth: 260 }}
              />
              <button onClick={() => setProfExpandidoId(profExpandidoId === p.id ? null : p.id)} className="text-xs font-medium px-2.5 py-1.5 rounded-md" style={{ color: C.inkSoft, border: `1px solid ${C.line}` }}>
                {profExpandidoId === p.id ? "Ocultar indisponibilidade" : "Definir indisponibilidade"}
              </button>
              <IconBtn tone="danger" title="Remover" onClick={() => onRemove(p.id)}><Trash2 size={15} /></IconBtn>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {disciplinas.length === 0 && <span className="text-xs" style={{ color: C.inkFaint }}>Cadastre disciplinas primeiro.</span>}
              {disciplinas.map((d) => {
                const marcado = p.disciplinaIds.includes(d.id);
                return (
                  <button key={d.id} onClick={() => onToggleDisciplina(p.id, d.id)} className="px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5" style={{ background: marcado ? d.cor : "#fff", color: marcado ? "#fff" : C.inkSoft, border: `1px solid ${marcado ? d.cor : C.line}` }}>
                    {d.nome || "sem nome"}
                  </button>
                );
              })}
            </div>

            {profExpandidoId === p.id && (
              <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${C.lineSoft}` }}>
                <FieldLabel>Clique nos horários em que este professor NÃO pode dar aula</FieldLabel>
                <MiniIndisponibilidadeGrid config={config} value={p.indisponivel} onToggle={(key) => onToggleIndisponivel(p.id, key)} />
              </div>
            )}
          </div>
        ))}
      </div>
      <button onClick={onNext} className="mt-6 flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium text-white" style={{ background: C.primary }}>
        Continuar <ChevronRight size={15} />
      </button>
    </Panel>
  );
}
