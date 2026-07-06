import { ChevronRight } from "lucide-react";
import { C, MONO } from "./tokens";
import { Panel, FieldLabel } from "./ui";

export function StepConfiguracao({ config, capacidade, onSetPeriodos, onToggleSabado, onNext }) {
  return (
    <Panel style={{ padding: 24 }}>
      <h2 className="text-base font-semibold mb-4">Estrutura da semana letiva</h2>
      <div className="grid grid-cols-2 gap-6">
        <div>
          <FieldLabel>Aulas por dia</FieldLabel>
          <div className="flex items-center gap-2">
            <button onClick={() => onSetPeriodos(config.periodos_por_dia - 1)} className="w-8 h-8 rounded-md text-sm font-medium" style={{ border: `1px solid ${C.line}`, color: C.ink }}>−</button>
            <span style={{ fontFamily: MONO, fontSize: 18, width: 32, textAlign: "center" }}>{config.periodos_por_dia}</span>
            <button onClick={() => onSetPeriodos(config.periodos_por_dia + 1)} className="w-8 h-8 rounded-md text-sm font-medium" style={{ border: `1px solid ${C.line}`, color: C.ink }}>+</button>
          </div>
        </div>
        <div>
          <FieldLabel>Dias letivos</FieldLabel>
          <div className="flex flex-wrap gap-1.5">
            {["Seg", "Ter", "Qua", "Qui", "Sex"].map((d) => (
              <span key={d} className="px-2.5 py-1.5 rounded-md text-xs" style={{ background: C.panelAlt, color: C.inkSoft }}>{d}</span>
            ))}
            <button
              onClick={onToggleSabado}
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
      <button onClick={onNext} className="mt-6 flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium text-white" style={{ background: C.primary }}>
        Continuar <ChevronRight size={15} />
      </button>
    </Panel>
  );
}
