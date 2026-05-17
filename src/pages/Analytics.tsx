import { useState, useEffect } from "react";
import { adminApi, AnalyticsData, AdminStats } from "../lib/adminApi";
import { useToast } from "@/lib/toast";
import { Spinner, SectionHeader, ACard } from "../components/AdminUI";

interface Props { stats: AdminStats | null }

const Analytics = ({ stats }: Props) => {
  const { toast } = useToast();
  const [data,    setData]    = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getAnalytics()
      .then(setData)
      .catch(() => toast({ title: "Failed to load analytics", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const maxSignups = Math.max(1, ...(data?.signupsByDay ?? []).map(d => d.count));

  return (
    <div className="space-y-5 fadein">
      <SectionHeader title="Analytics" sub="Platform metrics — real data from database, last 30 days." />

      {/* Summary metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {[
          { label: "Verification pass rate",
            value: stats && stats.startups > 0
              ? `${Math.round(((data?.verStats?.find(v => v._id === "approved")?.count ?? 0) / stats.startups) * 100)}%`
              : "—",
            color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Collab success rate",
            value: stats && stats.totalApplications > 0
              ? `${Math.round((stats.acceptedApplications / stats.totalApplications) * 100)}%`
              : "—",
            color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Open problem rate",
            value: stats && stats.totalProblems > 0
              ? `${Math.round((stats.openProblems / stats.totalProblems) * 100)}%`
              : "—",
            color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Open reports",     value: String(stats?.openReports ?? 0), color: "text-red-600",    bg: "bg-red-50" },
          { label: "Suspended users",  value: String(stats?.suspended ?? 0),   color: "text-orange-600", bg: "bg-orange-50" },
          { label: "Total milestones", value: String(stats?.milestones ?? 0),  color: "text-violet-600", bg: "bg-violet-50" },
        ].map(m => (
          <ACard key={m.label} className="p-5">
            <p className={`text-[28px] font-700 leading-none ${m.color}`}>{m.value}</p>
            <p className="text-[12px] text-slate-500 mt-2">{m.label}</p>
          </ACard>
        ))}
      </div>

      {/* Signup bar chart */}
      {data?.signupsByDay && data.signupsByDay.length > 0 && (
        <ACard className="p-5">
          <p className="text-[13px] font-600 text-slate-800 mb-1">New signups — last 30 days</p>
          <p className="text-[11.5px] text-slate-400 mb-4">{data.signupsByDay.reduce((a,b) => a+b.count, 0)} total signups</p>
          <div className="flex items-end gap-1 h-28">
            {data.signupsByDay.map(d => (
              <div key={d._id} className="flex-1 group relative" title={`${d._id}: ${d.count}`}>
                <div className="w-full rounded-t-sm bg-blue-100 hover:bg-blue-400 transition-colors"
                  style={{ height: `${(d.count / maxSignups) * 100}%`, minHeight: d.count > 0 ? "3px" : "0" }} />
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-[10.5px] text-slate-400">{data.signupsByDay[0]?._id}</span>
            <span className="text-[10.5px] text-slate-400">{data.signupsByDay[data.signupsByDay.length-1]?._id}</span>
          </div>
        </ACard>
      )}

      {/* Verification breakdown */}
      {data?.verStats && data.verStats.length > 0 && (
        <ACard className="p-5">
          <p className="text-[13px] font-600 text-slate-800 mb-4">Startup verification breakdown</p>
          <div className="space-y-3">
            {data.verStats.map(v => {
              const total = data.verStats.reduce((a,b) => a+b.count, 0);
              const pct = total > 0 ? Math.round((v.count / total) * 100) : 0;
              const colors: Record<string, string> = {
                approved: "bg-emerald-400", pending: "bg-amber-400",
                rejected: "bg-red-400", more_info: "bg-blue-400", not_required: "bg-slate-200",
              };
              return (
                <div key={v._id}>
                  <div className="flex justify-between text-[12px] mb-1.5">
                    <span className="text-slate-600 capitalize">{(v._id ?? "unknown").replace("_"," ")}</span>
                    <span className="text-slate-800 font-600">{v.count} <span className="text-slate-400 font-400">({pct}%)</span></span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${colors[v._id] ?? "bg-slate-300"} transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </ACard>
      )}

      {/* User breakdown */}
      {stats && (
        <ACard className="p-5">
          <p className="text-[13px] font-600 text-slate-800 mb-4">User role distribution</p>
          <div className="space-y-3">
            {[
              { label: "Startups",    value: stats.startups,    pct: Math.round((stats.startups/Math.max(stats.totalUsers,1))*100),    color: "bg-blue-500" },
              { label: "Freelancers", value: stats.freelancers, pct: Math.round((stats.freelancers/Math.max(stats.totalUsers,1))*100), color: "bg-violet-400" },
            ].map(b => (
              <div key={b.label}>
                <div className="flex justify-between text-[12px] mb-1.5">
                  <span className="text-slate-600">{b.label}</span>
                  <span className="text-slate-800 font-600">{b.value} <span className="text-slate-400 font-400">({b.pct}%)</span></span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${b.color}`} style={{ width: `${b.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </ACard>
      )}
    </div>
  );
};

export default Analytics;
