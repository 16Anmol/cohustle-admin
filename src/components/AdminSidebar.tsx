import {
  LayoutDashboard, UserCheck, Users, FileText,
  Handshake, Flag, MessageSquare,
} from "lucide-react";

export type AdminTab =
  | "dashboard" | "verification" | "users" | "problems"
  | "applications" | "reports" | "collab";

interface SidebarProps {
  active: AdminTab;
  onChange: (tab: AdminTab) => void;
  badges?: { verification?: number; reports?: number };
}

const groups: { label: string; items: { id: AdminTab; label: string; icon: any }[] }[] = [
  {
    label: "Overview",
    items: [
      { id: "dashboard",    label: "Dashboard",       icon: LayoutDashboard },
    ],
  },
  {
    label: "Moderation",
    items: [
      { id: "verification", label: "Verification",    icon: UserCheck },
      { id: "users",        label: "Users",           icon: Users },
      { id: "problems",     label: "Tasks",            icon: FileText },
      { id: "applications", label: "Applications",    icon: Handshake },
      { id: "reports",      label: "Reports",         icon: Flag },
      { id: "collab",       label: "Collab Requests", icon: MessageSquare },
    ],
  },
];

const AdminSidebar = ({ active, onChange, badges = {} }: SidebarProps) => {
  const getBadge = (id: AdminTab) =>
    id === "verification" ? badges.verification
  : id === "reports"      ? badges.reports
  : 0;

  return (
    <aside className="hidden md:flex w-[210px] min-h-[calc(100vh-56px)] flex-col bg-white border-r border-slate-200 sticky top-14 h-[calc(100vh-56px)] overflow-y-auto shrink-0">
      <nav className="flex-1 px-3 py-4 space-y-5">
        {groups.map(group => (
          <div key={group.label}>
            <p className="px-2 mb-1.5 text-[10px] font-700 uppercase tracking-widest text-slate-400 select-none">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map(item => {
                const Icon  = item.icon;
                const isAct = active === item.id;
                const badge = getBadge(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => onChange(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] transition-all duration-100 ${
                      isAct
                        ? "bg-blue-50 text-blue-700 font-600"
                        : "text-slate-600 font-500 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`h-[15px] w-[15px] shrink-0 ${isAct ? "text-blue-600" : "text-slate-400"}`}
                        strokeWidth={isAct ? 2.2 : 1.75}
                      />
                      {item.label}
                    </span>
                    {!!badge && (
                      <span className={`text-[10px] font-700 px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none ${
                        isAct ? "bg-blue-600 text-white" : "bg-red-500 text-white"
                      }`}>
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-4 py-3 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <div className="relative h-2 w-2">
            <div className="absolute inset-0 rounded-full bg-emerald-400" />
            <div className="absolute inset-0 rounded-full bg-emerald-400 dping" />
          </div>
          <span className="text-[11px] text-slate-400">All systems operational</span>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
