import {
  Users, FileText, Star, BarChart3, Handshake, Building2,
  UserCheck, Flag, MessageSquare, Ban, Activity,
  Clock,
} from "lucide-react";
import { AdminStats } from "../lib/adminApi";
import { StatCard, AlertBanner, Spinner } from "../components/AdminUI";
import { AdminTab } from "../components/AdminSidebar";

interface Props {
  stats: AdminStats | null;
  loading: boolean;
  goto: (tab: AdminTab) => void;
}

const Dashboard = ({ stats, loading, goto }: Props) => {
  if (loading) return <Spinner />;

  return (
    <div className="space-y-7 fadein">
      {/* Page title */}
      <div>
        <h1 className="text-[18px] font-700 text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">Live overview — all numbers pulled from the database.</p>
      </div>

      {/* Alert banners */}
      {(!!stats?.pendingVerifications || !!stats?.openReports || !!stats?.usersWithMissingDocs) && (
        <div className="space-y-2">
          {!!stats?.usersWithMissingDocs && (
            <AlertBanner color="red"
              text={`${stats.usersWithMissingDocs} user${stats.usersWithMissingDocs > 1 ? "s have" : " has"} not uploaded required documents`}
              label="Review docs" onClick={() => goto("verification")} />
          )}

          {!!stats?.openReports && (
            <AlertBanner color="red"
              text={`${stats.openReports} open report${stats.openReports > 1 ? "s" : ""} need attention`}
              label="View reports" onClick={() => goto("reports")} />
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Users"        value={stats?.totalUsers}           icon={Users}        accent="blue" />
        <StatCard label="Startups"           value={stats?.startups}             icon={Building2}    accent="violet" />
        <StatCard label="Freelancers"        value={stats?.freelancers}          icon={UserCheck}    accent="emerald" />
        <StatCard label="Problems Posted"    value={stats?.totalProblems}        icon={FileText}     accent="orange" />
        <StatCard label="Open Problems"      value={stats?.openProblems}         icon={Clock}        accent="amber" />
        <StatCard label="Applications"       value={stats?.totalApplications}    icon={Handshake}    accent="pink" />
        <StatCard label="Active Collabs"     value={stats?.acceptedApplications} icon={Activity}     accent="teal" />
        <StatCard label="Collab Requests"    value={stats?.collabRequests}       icon={MessageSquare}accent="indigo" />
        <StatCard label="Milestones"         value={stats?.milestones}           icon={BarChart3}    accent="cyan" />
        <StatCard label="Ratings"            value={stats?.ratings}              icon={Star}         accent="amber" />
        <StatCard label="Suspended"          value={stats?.suspended}            icon={Ban}          accent="red" />
        <StatCard label="Missing Docs"       value={stats?.usersWithMissingDocs} icon={FileText}     accent="orange" />
      </div>

      {/* Quick actions */}
      <div>
        <p className="text-[11px] font-700 uppercase tracking-widest text-slate-400 mb-3">Quick actions</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Verification Queue", desc: "Review pending startups",   icon: UserCheck,     tab: "verification" as AdminTab, color: "blue" },
            { label: "Reports & Disputes", desc: "Resolve open reports",      icon: Flag,          tab: "reports"      as AdminTab, color: "red" },
            { label: "User Management",    desc: "View & manage accounts",    icon: Users,         tab: "users"        as AdminTab, color: "emerald" },
            { label: "Tasks",              desc: "View all posted tasks",     icon: FileText,      tab: "problems"     as AdminTab, color: "orange" },
          ].map(a => {
            const Icon = a.icon;
            const colorMap: Record<string, string> = {
              blue:    "text-blue-600 bg-blue-50 group-hover:bg-blue-100",
              red:     "text-red-600 bg-red-50 group-hover:bg-red-100",
              emerald: "text-emerald-600 bg-emerald-50 group-hover:bg-emerald-100",
              orange:  "text-orange-600 bg-orange-50 group-hover:bg-orange-100",
            };
            return (
              <button key={a.label} onClick={() => goto(a.tab)}
                className="group bg-white border border-slate-200 rounded-xl p-4 text-left hover:border-slate-300 hover:shadow-card-md transition-all">
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg mb-3 transition-colors ${colorMap[a.color]}`}>
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
                </div>
                <p className="text-[13px] font-600 text-slate-800">{a.label}</p>
                <p className="text-[11.5px] text-slate-400 mt-0.5">{a.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
