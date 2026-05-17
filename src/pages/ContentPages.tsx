import { useState, useEffect } from "react";
import { FileText, Handshake, MessageSquare, Flag, Star, ExternalLink } from "lucide-react";
import { adminApi, AdminProblem, AdminApplication, AdminCollabRequest, AdminReport, AdminRating } from "../lib/adminApi";
import { useToast } from "@/lib/toast";
import { Spinner, Empty, Avatar, StatusPill, SectionHeader, ACard, FilterPills, SearchInput, Btn } from "../components/AdminUI";

// ─── Problems ─────────────────────────────────────────────────────────────────
export const Problems = () => {
  const { toast } = useToast();
  const [items,   setItems]   = useState<AdminProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [status,  setStatus]  = useState("");

  const load = async () => {
    setLoading(true);
    try { const { problems } = await adminApi.getProblems({ status: status || undefined, search: search || undefined }); setItems(problems); }
    catch { toast({ title: "Failed to load", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [status]);

  return (
    <div className="fadein">
      <SectionHeader title="Tasks" sub="All tasks posted on the platform.">
        <SearchInput value={search} onChange={setSearch} onSearch={load} placeholder="Search problems…" />
        <Btn variant="primary" onClick={load}>Search</Btn>
      </SectionHeader>
      <FilterPills value={status} onChange={setStatus}
        options={[{label:"All",value:""},{label:"Open",value:"open"},{label:"In Progress",value:"in_progress"},{label:"Closed",value:"closed"}]} />
      <div className="mt-5 space-y-2">
        {loading ? <Spinner /> : items.length === 0 ? <Empty icon={FileText} text="No problems found." /> :
        items.map(p => (
          <ACard key={p._id} className="px-5 py-4">
            <div className="flex items-start gap-3 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[13.5px] font-600 text-slate-900">{p.title}</p>
                  <StatusPill status={p.status} />
                </div>
                <p className="text-[12px] text-slate-500 mt-1 line-clamp-1">{p.description}</p>
                <div className="flex gap-1.5 mt-2 flex-wrap items-center">
                  {p.tags?.slice(0,3).map(t => <span key={t} className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md">{t}</span>)}
                  {typeof p.startupUserId === "object" && <span className="text-[11px] text-slate-400">by {p.startupUserId.fullName}</span>}
                  <span className="text-[11px] text-slate-400">{p.applicationCount} applicants</span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1">{new Date(p.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </ACard>
        ))}
      </div>
    </div>
  );
};

// ─── Applications ─────────────────────────────────────────────────────────────
export const Applications = () => {
  const { toast } = useToast();
  const [items,   setItems]   = useState<AdminApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [status,  setStatus]  = useState("");

  const load = async () => {
    setLoading(true);
    try { const { applications } = await adminApi.getApplications({ status: status || undefined }); setItems(applications); }
    catch { toast({ title: "Failed to load", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [status]);

  return (
    <div className="fadein">
      <SectionHeader title="Applications & Pitches" sub="All collaboration applications platform-wide." />
      <FilterPills value={status} onChange={setStatus}
        options={[{label:"All",value:""},{label:"Pending",value:"pending"},{label:"Accepted",value:"accepted"},{label:"Finalised",value:"finalised"},{label:"Declined",value:"better_luck"}]} />
      <div className="mt-5 space-y-2">
        {loading ? <Spinner /> : items.length === 0 ? <Empty icon={Handshake} text="No applications found." /> :
        items.map(a => (
          <ACard key={a._id} className="px-5 py-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <p className="text-[13.5px] font-600 text-slate-900">{a.problemTitle}</p>
                <p className="text-[12px] text-slate-500 mt-0.5">
                  <span className="font-500 text-slate-700">{typeof a.freelancerUserId === "object" ? a.freelancerUserId.fullName : "Freelancer"}</span>
                  <span className="mx-1.5 text-slate-300">→</span>
                  <span className="font-500 text-slate-700">{typeof a.startupUserId === "object" ? a.startupUserId.fullName : "Startup"}</span>
                </p>
                <div className="flex gap-2 mt-2 flex-wrap items-center">
                  <StatusPill status={a.status} />
                  {a.skills?.slice(0,3).map(s => <span key={s} className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md">{s}</span>)}
                </div>
              </div>
              <span className="text-[11px] text-slate-300 shrink-0">{new Date(a.createdAt).toLocaleDateString()}</span>
            </div>
          </ACard>
        ))}
      </div>
    </div>
  );
};

// ─── Collab Requests ──────────────────────────────────────────────────────────
export const CollabRequests = () => {
  const { toast } = useToast();
  const [items,   setItems]   = useState<AdminCollabRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [status,  setStatus]  = useState("");

  const load = async () => {
    setLoading(true);
    try { const { collabRequests } = await adminApi.getCollabRequests({ status: status || undefined }); setItems(collabRequests); }
    catch { toast({ title: "Failed to load", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [status]);

  return (
    <div className="fadein">
      <SectionHeader title="Collab Requests" sub="All collaboration requests on the platform." />
      <FilterPills value={status} onChange={setStatus}
        options={[{label:"All",value:""},{label:"Open",value:"open"},{label:"Closed",value:"closed"}]} />
      <div className="mt-5 space-y-2">
        {loading ? <Spinner /> : items.length === 0 ? <Empty icon={MessageSquare} text="No collab requests found." /> :
        items.map(c => (
          <ACard key={c._id} className="px-5 py-4">
            <div className="flex items-start gap-3 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[13.5px] font-600 text-slate-900">{c.title}</p>
                  <StatusPill status={c.status} />
                </div>
                <p className="text-[12px] text-slate-500 mt-1 line-clamp-1">{c.description}</p>
                <div className="flex gap-2 mt-2 flex-wrap items-center">
                  <span className="text-[11px] bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded-md">Looking for: {c.lookingFor}</span>
                  {typeof c.userId === "object" && <span className="text-[11px] text-slate-400">by {c.userId.fullName}</span>}
                </div>
                <p className="text-[11px] text-slate-300 mt-1">{new Date(c.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </ACard>
        ))}
      </div>
    </div>
  );
};

// ─── Reports — simple read-only list ─────────────────────────────────────────
export const Reports = () => {
  const { toast } = useToast();
  const [items,   setItems]   = useState<AdminReport[]>([]);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    try { const { reports } = await adminApi.getReports({}); setItems(reports); }
    catch { toast({ title: "Failed to load", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="fadein">
      <SectionHeader title="Reports" sub="All reports submitted by users against other users." />
      <div className="mt-5 space-y-3">
        {loading ? <Spinner /> : items.length === 0 ? <Empty icon={Flag} text="No reports found." /> :
        items.map(r => (
          <ACard key={r._id} className="p-5">
            <div className="flex items-start gap-4 flex-wrap">
              {/* Reporter */}
              <div className="flex items-center gap-2 shrink-0">
                <Avatar name={r.reporterUserId?.fullName} avatar={r.reporterUserId?.avatar} size="sm" />
                <div>
                  <p className="text-[12px] font-600 text-slate-700">{r.reporterUserId?.fullName ?? "Unknown"}</p>
                  <p className="text-[10.5px] text-slate-400 capitalize">{r.reporterUserId?.role}</p>
                </div>
              </div>

              <div className="text-slate-300 text-sm mt-1 shrink-0">→ reported →</div>

              {/* Reported */}
              <div className="flex items-center gap-2 shrink-0">
                <Avatar name={r.reportedUserId?.fullName} avatar={r.reportedUserId?.avatar} size="sm" />
                <div>
                  <p className="text-[12px] font-600 text-slate-700">{r.reportedUserId?.fullName ?? "Unknown"}</p>
                  <p className="text-[10.5px] text-slate-400 capitalize">{r.reportedUserId?.role}</p>
                </div>
              </div>

              <div className="flex-1" />
            </div>

            {/* Reason + description */}
            <div className="mt-3 pl-1">
              <p className="text-[13px] font-600 text-slate-800 capitalize">{r.reason.replace(/_/g, " ")}</p>
              {r.description && <p className="text-[12.5px] text-slate-500 mt-0.5">{r.description}</p>}
              {(r as any).screenshotUrl && (
                <a href={(r as any).screenshotUrl} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[12px] text-blue-600 hover:text-blue-800 mt-1.5 underline-offset-2 hover:underline">
                  <ExternalLink className="h-3 w-3" /> View screenshot proof
                </a>
              )}
              <p className="text-[11px] text-slate-400 mt-1.5">{new Date(r.createdAt).toLocaleString()}</p>
            </div>
          </ACard>
        ))}
      </div>
    </div>
  );
};

// ─── Ratings ─────────────────────────────────────────────────────────────────
export const Ratings = () => {
  const { toast } = useToast();
  const [items,   setItems]   = useState<AdminRating[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getRatings()
      .then(({ ratings }) => setItems(ratings))
      .catch(() => toast({ title: "Failed to load", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="fadein">
      <SectionHeader title="Ratings" sub="All peer ratings submitted on the platform." />
      <div className="space-y-2">
        {loading ? <Spinner /> : items.length === 0 ? <Empty icon={Star} text="No ratings yet." /> :
        items.map(r => {
          const reviewer = typeof r.reviewerId === "object" ? r.reviewerId : null;
          const reviewee = typeof r.revieweeId === "object" ? r.revieweeId : null;
          return (
            <ACard key={r._id} className="px-5 py-3.5">
              <div className="flex items-center gap-3">
                <Avatar name={reviewer?.fullName} avatar={reviewer?.avatar} size="sm" />
                <div>
                  <p className="text-[13px] text-slate-800">
                    <span className="font-600">{reviewer?.fullName ?? "?"}</span>
                    <span className="text-slate-400 mx-1.5">rated</span>
                    <span className="font-600">{reviewee?.fullName ?? "?"}</span>
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    {Array.from({length:5}).map((_,i) => (
                      <Star key={i} className={`h-3 w-3 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                    ))}
                    {r.comment && <span className="text-[11.5px] text-slate-400 ml-2 italic">"{r.comment}"</span>}
                  </div>
                </div>
                <span className="ml-auto text-[11px] text-slate-300">{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
            </ACard>
          );
        })}
      </div>
    </div>
  );
};
