import { ReactNode } from "react";

// ── Card ──────────────────────────────────────────────────────────────────────
export const ACard = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`bg-white border border-slate-200 rounded-xl shadow-card ${className}`}>
    {children}
  </div>
);

// ── Stat card ─────────────────────────────────────────────────────────────────
export const StatCard = ({
  label, value, icon: Icon, accent = "blue",
}: { label: string; value: number | string | undefined; icon: any; accent?: string }) => {
  const accents: Record<string, { bg: string; text: string; ring: string }> = {
    blue:    { bg: "bg-blue-50",    text: "text-blue-600",   ring: "ring-blue-100" },
    violet:  { bg: "bg-violet-50",  text: "text-violet-600", ring: "ring-violet-100" },
    emerald: { bg: "bg-emerald-50", text: "text-emerald-600",ring: "ring-emerald-100" },
    orange:  { bg: "bg-orange-50",  text: "text-orange-600", ring: "ring-orange-100" },
    amber:   { bg: "bg-amber-50",   text: "text-amber-600",  ring: "ring-amber-100" },
    red:     { bg: "bg-red-50",     text: "text-red-600",    ring: "ring-red-100" },
    teal:    { bg: "bg-teal-50",    text: "text-teal-600",   ring: "ring-teal-100" },
    pink:    { bg: "bg-pink-50",    text: "text-pink-600",   ring: "ring-pink-100" },
    indigo:  { bg: "bg-indigo-50",  text: "text-indigo-600", ring: "ring-indigo-100" },
    cyan:    { bg: "bg-cyan-50",    text: "text-cyan-600",   ring: "ring-cyan-100" },
  };
  const a = accents[accent] ?? accents.blue;
  return (
    <ACard className="p-5 flex items-center gap-4 hover:shadow-card-md transition-shadow">
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${a.bg} ring-4 ${a.ring} shrink-0`}>
        <Icon className={`h-5 w-5 ${a.text}`} strokeWidth={1.75} />
      </div>
      <div className="min-w-0">
        <p className="text-[22px] font-700 text-slate-900 leading-none">{value ?? "—"}</p>
        <p className="text-xs text-slate-500 mt-1 leading-tight">{label}</p>
      </div>
    </ACard>
  );
};

// ── Spinner ───────────────────────────────────────────────────────────────────
export const Spinner = () => (
  <div className="flex flex-col items-center justify-center py-20 gap-3">
    <div className="h-7 w-7 rounded-full border-[2.5px] border-slate-200 border-t-blue-600 spin" />
    <p className="text-xs text-slate-400">Loading from database…</p>
  </div>
);

// ── Empty state ───────────────────────────────────────────────────────────────
export const Empty = ({ icon: Icon, text }: { icon: any; text: string }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <div className="h-14 w-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
      <Icon className="h-6 w-6 text-slate-300" strokeWidth={1.5} />
    </div>
    <p className="text-sm text-slate-400 font-medium">{text}</p>
  </div>
);

// ── Avatar ────────────────────────────────────────────────────────────────────
export const Avatar = ({ name, avatar, size = "md" }: { name?: string; avatar?: string; size?: "sm" | "md" }) => {
  const cls = size === "sm" ? "h-8 w-8 text-xs" : "h-9 w-9 text-sm";
  if (avatar) return <img src={avatar} className={`${cls} rounded-full object-cover ring-2 ring-white shadow-sm`} alt="" />;
  return (
    <div className={`${cls} rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center shrink-0 ring-2 ring-white shadow-sm`}>
      {name?.[0]?.toUpperCase() ?? "?"}
    </div>
  );
};

// ── Verification badge ────────────────────────────────────────────────────────
export const VerBadge = ({ status }: { status: string }) => {
  const map: Record<string, string> = {
    pending:      "bg-amber-50  text-amber-700  border-amber-200",
    approved:     "bg-emerald-50 text-emerald-700 border-emerald-200",
    rejected:     "bg-red-50    text-red-700    border-red-200",
    more_info:    "bg-blue-50   text-blue-700   border-blue-200",
    not_required: "bg-slate-50  text-slate-500  border-slate-200",
  };
  const labels: Record<string, string> = {
    pending: "Pending", approved: "Approved", rejected: "Rejected",
    more_info: "Need Info", not_required: "N/A",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-600 border ${map[status] ?? map.not_required}`}>
      {labels[status] ?? status}
    </span>
  );
};

// ── Status pill ───────────────────────────────────────────────────────────────
export const StatusPill = ({ status }: { status: string }) => {
  const map: Record<string, string> = {
    open:        "bg-emerald-50 text-emerald-700 border-emerald-200",
    closed:      "bg-slate-100  text-slate-500   border-slate-200",
    in_progress: "bg-blue-50    text-blue-700    border-blue-200",
    pending:     "bg-amber-50   text-amber-700   border-amber-200",
    resolved:    "bg-emerald-50 text-emerald-700 border-emerald-200",
    dismissed:   "bg-slate-100  text-slate-500   border-slate-200",
    finalised:   "bg-emerald-50 text-emerald-700 border-emerald-200",
    accepted:    "bg-emerald-50 text-emerald-700 border-emerald-200",
    better_luck: "bg-red-50     text-red-600     border-red-200",
    selected:    "bg-blue-50    text-blue-700    border-blue-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-500 border capitalize ${map[status] ?? "bg-slate-50 text-slate-500 border-slate-200"}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
};

// ── Filter tabs ───────────────────────────────────────────────────────────────
export const FilterPills = ({
  options, value, onChange,
}: { options: { label: string; value: string }[]; value: string; onChange: (v: string) => void }) => (
  <div className="flex gap-1.5 flex-wrap bg-slate-100 p-1 rounded-lg w-fit">
    {options.map(o => (
      <button key={o.value} onClick={() => onChange(o.value)}
        className={`px-3 py-1.5 rounded-md text-[12px] font-500 transition-all ${
          value === o.value
            ? "bg-white text-slate-900 shadow-card font-600"
            : "text-slate-500 hover:text-slate-700"
        }`}>
        {o.label}
      </button>
    ))}
  </div>
);

// ── Section header ────────────────────────────────────────────────────────────
export const SectionHeader = ({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) => (
  <div className="flex items-start justify-between flex-wrap gap-3 mb-6">
    <div>
      <h1 className="text-[18px] font-700 text-slate-900 tracking-tight">{title}</h1>
      {sub && <p className="text-[13px] text-slate-500 mt-0.5">{sub}</p>}
    </div>
    {children && <div className="flex items-center gap-2">{children}</div>}
  </div>
);

// ── Alert banner ──────────────────────────────────────────────────────────────
export const AlertBanner = ({ text, onClick, label, color = "amber" }: {
  text: string; onClick?: () => void; label?: string; color?: "amber" | "red" | "blue";
}) => {
  const styles = {
    amber: { wrap: "bg-amber-50  border-amber-200  text-amber-800",  btn: "bg-amber-100  text-amber-800  hover:bg-amber-200" },
    red:   { wrap: "bg-red-50    border-red-200    text-red-800",    btn: "bg-red-100    text-red-800    hover:bg-red-200" },
    blue:  { wrap: "bg-blue-50   border-blue-200   text-blue-800",   btn: "bg-blue-100   text-blue-800   hover:bg-blue-200" },
  };
  const s = styles[color];
  return (
    <div className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${s.wrap}`}>
      <span className="flex-1 text-[13px] font-500">{text}</span>
      {label && onClick && (
        <button onClick={onClick} className={`text-[12px] font-600 px-3 py-1.5 rounded-md transition-colors ${s.btn}`}>
          {label} →
        </button>
      )}
    </div>
  );
};

// ── Button ────────────────────────────────────────────────────────────────────
export const Btn = ({
  children, onClick, variant = "primary", size = "sm", disabled, className = "", type = "button",
}: {
  children: ReactNode; onClick?: () => void; type?: "button"|"submit";
  variant?: "primary"|"danger"|"ghost"|"outline"|"success"; size?: "sm"|"md"; disabled?: boolean; className?: string;
}) => {
  const base = "inline-flex items-center gap-1.5 font-500 rounded-lg transition-all select-none disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap";
  const sizes = { sm: "px-3 py-1.5 text-[12px]", md: "px-4 py-2 text-[13px]" };
  const variants = {
    primary: "bg-blue-600 text-white border border-blue-700 hover:bg-blue-700 shadow-sm",
    danger:  "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100",
    success: "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100",
    ghost:   "text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent",
    outline: "bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 shadow-sm",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

// ── Search input ──────────────────────────────────────────────────────────────
export const SearchInput = ({
  value, onChange, onSearch, placeholder = "Search…",
}: { value: string; onChange: (v: string) => void; onSearch?: () => void; placeholder?: string }) => (
  <div className="relative">
    <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      onKeyDown={e => e.key === "Enter" && onSearch?.()}
      placeholder={placeholder}
      className="pl-9 pr-4 py-2 text-[13px] bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 w-56 shadow-sm transition-all"
    />
  </div>
);
