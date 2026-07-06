import { Plus, Trash2, ChevronRight } from "lucide-react";
import { C, PALETA } from "./tokens";
import { Panel, EmptyHint, TextInput, IconBtn } from "./ui";

export function StepDisciplinas({ disciplinas, onAdd, onUpdateLocal, onPersist, onRemove, onNext }) {
  return (
    <Panel style={{ padding: 24 }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold">Disciplinas</h2>
        <button onClick={onAdd} className="flex items-center gap-1 text-sm font-medium px-3 py-1.5 rounded-md" style={{ background: C.primaryBg, color: C.primaryDark }}>
          <Plus size={14} /> Nova disciplina
        </button>
      </div>
      {disciplinas.length === 0 && <EmptyHint text="Nenhuma disciplina cadastrada ainda." />}
      <div className="flex flex-col gap-2">
        {disciplinas.map((d) => (
          <div key={d.id} className="flex items-center gap-2 p-2 rounded-lg" style={{ background: C.panelAlt }}>
            <div className="flex gap-1">
              {PALETA.map((cor) => (
                <button key={cor} onClick={() => { onUpdateLocal(d.id, { cor }); onPersist(d.id, { cor }); }} className="w-5 h-5 rounded-full shrink-0" style={{ background: cor, outline: d.cor === cor ? `2px solid ${C.ink}` : "none", outlineOffset: 2 }} />
              ))}
            </div>
            <TextInput
              placeholder="Nome da disciplina"
              value={d.nome}
              onChange={(e) => onUpdateLocal(d.id, { nome: e.target.value })}
              onBlur={() => onPersist(d.id, { nome: d.nome })}
              style={{ maxWidth: 260 }}
            />
            <IconBtn tone="danger" title="Remover" onClick={() => onRemove(d.id)}><Trash2 size={15} /></IconBtn>
          </div>
        ))}
      </div>
      <button onClick={onNext} className="mt-6 flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium text-white" style={{ background: C.primary }}>
        Continuar <ChevronRight size={15} />
      </button>
    </Panel>
  );
}
