import { C, MONO } from "./tokens";

export function StepTab({ n, label, icon: Icon, active, onClick }) {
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

export function FieldLabel({ children }) {
  return (
    <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: C.inkFaint, letterSpacing: "0.06em" }}>
      {children}
    </label>
  );
}

export function TextInput(props) {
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

export function Select(props) {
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

export function IconBtn({ onClick, title, children, tone = "ghost" }) {
  const tones = { ghost: { color: C.inkFaint, background: "transparent" }, danger: { color: C.danger, background: "transparent" } };
  return (
    <button onClick={onClick} title={title} className="p-1.5 rounded-md hover:opacity-70 transition-opacity" style={tones[tone]}>
      {children}
    </button>
  );
}

export function Panel({ children, style }) {
  return (
    <div className="rounded-xl" style={{ background: C.panel, border: `1px solid ${C.lineSoft}`, ...style }}>
      {children}
    </div>
  );
}

export function EmptyHint({ text }) {
  return (
    <div className="text-sm py-6 text-center rounded-lg" style={{ color: C.inkFaint, background: C.panelAlt }}>
      {text}
    </div>
  );
}

export function StatusBanner({ tone, icon: Icon, title, text }) {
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
