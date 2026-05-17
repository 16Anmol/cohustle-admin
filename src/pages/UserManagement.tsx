import { useState, useEffect } from "react";
import {
  Trash2, Ban, RotateCcw, Users, AlertCircle, X,
  ExternalLink, Mail, MapPin, Briefcase, Globe, Github,
  Linkedin, DollarSign, Clock, FileText, Shield, Building2,
  ChevronRight, Phone, Tag, Calendar,
} from "lucide-react";
import {
  adminApi, AdminUser, AdminStartupProfile, AdminFreelancerProfile,
} from "../lib/adminApi";
import { useToast } from "@/lib/toast";
import {
  Spinner, Empty, Avatar, VerBadge, SectionHeader,
  Btn, SearchInput, ACard, FilterPills,
} from "../components/AdminUI";

// ─── Suspend modal ─────────────────────────────────────────────────────────────
const SuspendModal = ({
  user, onConfirm, onClose,
}: { user: AdminUser; onConfirm: (reason: string) => void; onClose: () => void }) => {
  const [reason, setReason] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4"
      onClick={onClose}>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card-lg w-full max-w-md fadein"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between p-5 border-b border-slate-100">
          <div>
            <h2 className="text-[15px] font-700 text-slate-900">Suspend Account</h2>
            <p className="text-[12.5px] text-slate-500 mt-0.5">{user.fullName} · {user.email}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" strokeWidth={2} />
            <p className="text-[12.5px] text-amber-800 leading-relaxed">
              This user will be blocked from pitching, applying, and messaging. The reason will be shown to them.
            </p>
          </div>
          <div>
            <label className="block text-[12px] font-600 text-slate-600 mb-1.5">
              Reason for suspension <span className="text-red-500">*</span>
            </label>
            <textarea rows={3} value={reason} onChange={e => setReason(e.target.value)}
              placeholder="e.g. Spamming other users, posting fraudulent projects, abusive behavior…"
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-[13px] text-slate-800 placeholder:text-slate-400 resize-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
            <p className="text-[11px] text-slate-400 mt-1">This reason will be shown to the user on their dashboard.</p>
          </div>
          <div className="flex gap-2.5 pt-1">
            <Btn variant="outline" size="md" className="flex-1 justify-center" onClick={onClose}>Cancel</Btn>
            <button disabled={!reason.trim()} onClick={() => onConfirm(reason.trim())}
              className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white text-[13px] font-600 py-2 rounded-lg border border-red-700 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
              <Ban className="h-4 w-4" /> Suspend Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Profile field row ─────────────────────────────────────────────────────────
const Field = ({ label, value, link }: { label: string; value?: string | number | null; link?: boolean }) => {
  if (!value && value !== 0) return null;
  return (
    <div>
      <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-0.5">{label}</p>
      {link && typeof value === "string" ? (
        <a href={value} target="_blank" rel="noreferrer"
          className="text-[13px] text-blue-600 hover:text-blue-800 flex items-center gap-1 underline-offset-2 hover:underline transition-colors">
          {value} <ExternalLink className="h-3 w-3 shrink-0" />
        </a>
      ) : (
        <p className="text-[13px] text-slate-800">{value}</p>
      )}
    </div>
  );
};

// ─── Profile drawer ────────────────────────────────────────────────────────────
const ProfileDrawer = ({
  userId, onClose,
  onSuspend, onReinstate, onDelete,
}: {
  userId: string;
  onClose: () => void;
  onSuspend: (u: AdminUser) => void;
  onReinstate: (u: AdminUser) => void;
  onDelete: (u: AdminUser) => void;
}) => {
  const { toast } = useToast();
  const [loading,  setLoading]  = useState(true);
  const [user,     setUser]     = useState<AdminUser | null>(null);
  const [profile,  setProfile]  = useState<AdminStartupProfile | AdminFreelancerProfile | null>(null);

  useEffect(() => {
    adminApi.getUserProfile(userId)
      .then(({ user: u, profile: p }) => { setUser(u); setProfile(p); })
      .catch(() => toast({ title: "Failed to load profile", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [userId]);

  const sp = user?.role === "startup"    ? profile as AdminStartupProfile    : null;
  const fp = user?.role === "freelancer" ? profile as AdminFreelancerProfile : null;

  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      {/* Backdrop */}
      <div className="flex-1 bg-slate-900/30 backdrop-blur-sm" />

      {/* Drawer */}
      <div className="w-full max-w-xl bg-white shadow-card-lg overflow-y-auto fadein flex flex-col"
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 className="text-[15px] font-700 text-slate-900">Full Profile</h2>
          <button onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center flex-1 py-20">
            <div className="h-7 w-7 rounded-full border-[2.5px] border-slate-200 border-t-blue-600 spin" />
          </div>
        ) : !user ? (
          <div className="flex items-center justify-center flex-1 py-20 text-slate-400">User not found.</div>
        ) : (
          <div className="flex-1 px-6 py-5 space-y-6">

            {/* ── Identity ── */}
            <div className="flex items-start gap-4">
              <div className="relative shrink-0">
                {user.avatar
                  ? <img src={user.avatar} className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white shadow-card" alt="" />
                  : <div className="h-16 w-16 rounded-2xl bg-blue-100 text-blue-700 font-700 text-2xl flex items-center justify-center ring-2 ring-white shadow-card">
                      {user.fullName?.[0]?.toUpperCase()}
                    </div>
                }
                {user.suspended && (
                  <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-red-500 border-2 border-white flex items-center justify-center">
                    <Ban className="h-2.5 w-2.5 text-white" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-[17px] font-700 text-slate-900">{user.fullName}</h3>
                  {user.suspended && (
                    <span className="text-[10.5px] bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded-full font-600">Suspended</span>
                  )}
                </div>
                <p className="text-[12.5px] text-slate-500 mt-0.5">{user.email}</p>
                <div className="flex gap-2 mt-2 flex-wrap items-center">
                  {user.role && (
                    <span className={`text-[11px] font-600 px-2.5 py-0.5 rounded-full capitalize ${
                      user.role === "startup" ? "bg-blue-50 text-blue-700 border border-blue-200"
                                             : "bg-violet-50 text-violet-700 border border-violet-200"
                    }`}>
                      {user.role === "startup" ? "🏢" : "💼"} {user.role}
                    </span>
                  )}
                  {user.onboarded && <span className="text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-500">Onboarded</span>}
                  {user.role === "startup" && user.verificationStatus !== "not_required" && <VerBadge status={user.verificationStatus} />}
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Joined {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
            </div>

            {/* ── Suspension notice ── */}
            {user.suspended && (user as any).suspensionReason && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3.5">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" strokeWidth={2} />
                <div>
                  <p className="text-[12.5px] font-600 text-red-800">Account suspended</p>
                  <p className="text-[12.5px] text-red-700 mt-0.5">{(user as any).suspensionReason}</p>
                  {(user as any).suspendedAt && (
                    <p className="text-[11px] text-red-500 mt-1">
                      Suspended on {new Date((user as any).suspendedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* ── Account meta ── */}
            <div>
              <p className="text-[11px] font-700 uppercase tracking-widest text-slate-400 mb-3">Account Details</p>
              <div className="bg-slate-50 rounded-xl border border-slate-100 divide-y divide-slate-100">
                {[
                  { label: "User ID",    value: user._id },
                  { label: "Role",       value: user.role ?? "Not set" },
                  { label: "Onboarded",  value: user.onboarded ? "Yes" : "No" },
                  { label: "Verification", value: user.verificationStatus?.replace(/_/g, " ") ?? "N/A" },
                  ...(user.verificationRejectionReason ? [{ label: "Rejection Reason", value: user.verificationRejectionReason }] : []),
                  { label: "Tags",       value: user.tags?.join(", ") || "None" },
                ].map(r => (
                  <div key={r.label} className="flex items-center justify-between px-4 py-2.5 gap-4">
                    <span className="text-[12px] text-slate-500 shrink-0">{r.label}</span>
                    <span className="text-[12.5px] text-slate-800 font-500 text-right truncate">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Startup profile ── */}
            {sp && (
              <div>
                <p className="text-[11px] font-700 uppercase tracking-widest text-slate-400 mb-3">Startup Profile</p>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Startup Name"   value={sp.startupName} />
                    <Field label="Industry"        value={sp.industry} />
                    <Field label="Funding Stage"   value={sp.fundingStage} />
                    <Field label="Team Size"       value={sp.teamSize} />
                    <Field label="Location"        value={sp.location} />
                  </div>
                  {sp.description && (
                    <div>
                      <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-1">Description</p>
                      <p className="text-[13px] text-slate-700 leading-relaxed bg-slate-50 rounded-lg px-3.5 py-3 border border-slate-100">{sp.description}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-2.5">
                    <Field label="Website"        value={sp.website}      link />
                    <Field label="LinkedIn Page"  value={sp.linkedinPage} link />
                  </div>

                  {/* Documents */}
                  <div>
                    <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-2">Submitted Documents</p>
                    <div className="space-y-2">
                      {[
                        { label: "Identity Proof",   url: sp.identityProof },
                        { label: "Company Document", url: sp.companyDocument },
                        { label: "Pitch Deck",       url: sp.pitchDeck },
                      ].map(doc => doc.url ? (
                        <a key={doc.label} href={doc.url} target="_blank" rel="noreferrer"
                          className="flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50 hover:bg-blue-100 px-4 py-3 transition-colors group">
                          <div className="flex items-center gap-2.5">
                            <div className="h-7 w-7 rounded-md bg-blue-600 flex items-center justify-center shrink-0">
                              <FileText className="h-3.5 w-3.5 text-white" />
                            </div>
                            <span className="text-[13px] font-500 text-blue-800">{doc.label}</span>
                          </div>
                          <ExternalLink className="h-3.5 w-3.5 text-blue-500 group-hover:text-blue-700" />
                        </a>
                      ) : (
                        <div key={doc.label} className="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                          <div className="h-7 w-7 rounded-md bg-slate-200 flex items-center justify-center shrink-0">
                            <FileText className="h-3.5 w-3.5 text-slate-400" />
                          </div>
                          <span className="text-[13px] text-slate-400">{doc.label} — not uploaded</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Freelancer profile ── */}
            {fp && (
              <div>
                <p className="text-[11px] font-700 uppercase tracking-widest text-slate-400 mb-3">Freelancer Profile</p>
                <div className="space-y-4">
                  {fp.bio && (
                    <div>
                      <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-1">Bio</p>
                      <p className="text-[13px] text-slate-700 leading-relaxed bg-slate-50 rounded-lg px-3.5 py-3 border border-slate-100">{fp.bio}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Location"      value={fp.location} />
                    <Field label="Experience"    value={fp.experience} />
                    <Field label="Availability"  value={fp.availability} />
                    <Field label="Hourly Rate"   value={fp.hourlyRate ? `₹${fp.hourlyRate}/hr` : null} />
                  </div>

                  {fp.skills?.length > 0 && (
                    <div>
                      <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-2">Skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {fp.skills.map(s => (
                          <span key={s} className="text-[12px] bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full font-500">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2.5">
                    <Field label="Portfolio"  value={fp.portfolioLink} link />
                    <Field label="GitHub"     value={fp.githubLink}    link />
                    <Field label="LinkedIn"   value={fp.linkedinLink}  link />
                  </div>

                  {/* Documents */}
                  <div>
                    <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-2">Submitted Documents</p>
                    <div className="space-y-2">
                      {[
                        { label: "Identity Proof", url: fp.identityProof },
                        { label: "Resume / CV",    url: fp.resumeLink },
                      ].map(doc => doc.url ? (
                        <a key={doc.label} href={doc.url} target="_blank" rel="noreferrer"
                          className="flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50 hover:bg-blue-100 px-4 py-3 transition-colors group">
                          <div className="flex items-center gap-2.5">
                            <div className="h-7 w-7 rounded-md bg-blue-600 flex items-center justify-center shrink-0">
                              <FileText className="h-3.5 w-3.5 text-white" />
                            </div>
                            <span className="text-[13px] font-500 text-blue-800">{doc.label}</span>
                          </div>
                          <ExternalLink className="h-3.5 w-3.5 text-blue-500 group-hover:text-blue-700" />
                        </a>
                      ) : (
                        <div key={doc.label} className="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                          <div className="h-7 w-7 rounded-md bg-slate-200 flex items-center justify-center shrink-0">
                            <FileText className="h-3.5 w-3.5 text-slate-400" />
                          </div>
                          <span className="text-[13px] text-slate-400">{doc.label} — not uploaded</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* No profile yet */}
            {!sp && !fp && user.onboarded && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-5 text-center">
                <p className="text-[13px] text-slate-500">No profile data found for this user.</p>
              </div>
            )}
            {!user.onboarded && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-5 text-center">
                <p className="text-[13px] text-amber-700 font-500">This user hasn't completed onboarding yet.</p>
              </div>
            )}
          </div>
        )}

        {/* ── Action bar ── */}
        {user && (
          <div className="px-6 py-4 border-t border-slate-100 bg-white sticky bottom-0 flex items-center gap-2.5 flex-wrap">
            {user.suspended ? (
              <Btn variant="outline" onClick={() => { onReinstate(user); onClose(); }}>
                <RotateCcw className="h-3.5 w-3.5" /> Reinstate
              </Btn>
            ) : (
              <button onClick={() => { onSuspend(user); }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-500 text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 hover:bg-red-50 rounded-lg transition-all">
                <Ban className="h-3.5 w-3.5" /> Suspend
              </button>
            )}
            <button onClick={() => { onDelete(user); onClose(); }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-500 text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-lg transition-all">
              <Trash2 className="h-3.5 w-3.5" /> Delete Account
            </button>
            <div className="flex-1" />
            <Btn variant="outline" onClick={onClose}>Close</Btn>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Main UserManagement ───────────────────────────────────────────────────────
const UserManagement = () => {
  const { toast } = useToast();
  const [users,         setUsers]         = useState<AdminUser[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [search,        setSearch]        = useState("");
  const [role,          setRole]          = useState("");
  const [total,         setTotal]         = useState(0);
  const [suspendTarget, setSuspendTarget] = useState<AdminUser | null>(null);
  const [viewUserId,    setViewUserId]    = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { users: u, total: t } = await adminApi.getUsers({ search: search || undefined, role: role || undefined });
      setUsers(u); setTotal(t);
    } catch { toast({ title: "Failed to load users", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [role]);

  const del = async (u: AdminUser) => {
    if (!confirm(`Permanently delete ${u.fullName}?`)) return;
    try {
      await adminApi.deleteUser(u._id);
      setUsers(p => p.filter(x => x._id !== u._id));
      toast({ title: "User deleted" });
    } catch (e: any) { toast({ title: "Error", description: e.message, variant: "destructive" }); }
  };

  const confirmSuspend = async (reason: string) => {
    if (!suspendTarget) return;
    try {
      await adminApi.suspendUser(suspendTarget._id, true, reason);
      setUsers(p => p.map(u => u._id === suspendTarget._id
        ? { ...u, suspended: true, suspensionReason: reason } : u
      ));
      setSuspendTarget(null);
      toast({ title: `${suspendTarget.fullName} has been suspended` });
    } catch (e: any) { toast({ title: "Error", description: e.message, variant: "destructive" }); }
  };

  const reinstate = async (u: AdminUser) => {
    try {
      await adminApi.suspendUser(u._id, false, "");
      setUsers(p => p.map(x => x._id === u._id ? { ...x, suspended: false, suspensionReason: "" } : x));
      toast({ title: `${u.fullName} has been reinstated` });
    } catch (e: any) { toast({ title: "Error", description: e.message, variant: "destructive" }); }
  };

  return (
    <div className="fadein">
      <SectionHeader title="User Management" sub={`${total} total users on the platform`}>
        <SearchInput value={search} onChange={setSearch} onSearch={load} placeholder="Search name or email…" />
        <Btn variant="primary" onClick={load}>Search</Btn>
      </SectionHeader>

      <FilterPills value={role} onChange={setRole}
        options={[{ label: "All", value: "" }, { label: "Startups", value: "startup" }, { label: "Freelancers", value: "freelancer" }]}
      />

      <div className="mt-5 space-y-2">
        {loading ? <Spinner /> : users.length === 0 ? (
          <Empty icon={Users} text="No users found." />
        ) : users.map(u => (
          <ACard key={u._id}
            className={`px-5 py-4 card-hover cursor-pointer ${u.suspended ? "border-red-200 bg-red-50/20" : ""}`}
            onClick={() => setViewUserId(u._id)}>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div className="flex items-start gap-3">
                <div className="relative shrink-0">
                  <Avatar name={u.fullName} avatar={u.avatar} size="sm" />
                  {u.suspended && (
                    <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-red-500 border-2 border-white flex items-center justify-center">
                      <Ban className="h-2 w-2 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[13.5px] font-600 text-slate-900">{u.fullName}</p>
                    {u.suspended && (
                      <span className="text-[10.5px] bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded-full font-600">Suspended</span>
                    )}
                  </div>
                  <p className="text-[12px] text-slate-400">{u.email}</p>

                  {u.suspended && (u as any).suspensionReason && (
                    <div className="flex items-start gap-1.5 mt-1.5 bg-red-50 border border-red-100 rounded-lg px-2.5 py-1.5 max-w-sm">
                      <AlertCircle className="h-3 w-3 text-red-500 shrink-0 mt-0.5" strokeWidth={2} />
                      <p className="text-[11.5px] text-red-700 font-500">Reason: {(u as any).suspensionReason}</p>
                    </div>
                  )}

                  <div className="flex gap-1.5 mt-1.5 flex-wrap items-center">
                    {u.role && (
                      <span className={`text-[11px] font-500 px-2 py-0.5 rounded-md capitalize ${
                        u.role === "startup" ? "bg-blue-50 text-blue-700" : "bg-violet-50 text-violet-700"
                      }`}>{u.role}</span>
                    )}
                    {u.onboarded && <span className="text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md font-500">Onboarded</span>}
                    {u.role === "startup" && u.verificationStatus !== "not_required" && <VerBadge status={u.verificationStatus} />}
                    <span className="text-[11px] text-slate-300">Joined {new Date(u.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                <Btn variant="outline" size="sm" onClick={() => setViewUserId(u._id)}>
                  View Profile <ChevronRight className="h-3.5 w-3.5" />
                </Btn>
                {u.suspended ? (
                  <Btn variant="outline" onClick={() => reinstate(u)}>
                    <RotateCcw className="h-3.5 w-3.5" /> Reinstate
                  </Btn>
                ) : (
                  <button onClick={() => setSuspendTarget(u)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-500 text-red-600 hover:text-red-700 border border-red-100 hover:border-red-200 hover:bg-red-50 rounded-lg transition-all">
                    <Ban className="h-3.5 w-3.5" /> Suspend
                  </button>
                )}
              </div>
            </div>
          </ACard>
        ))}
      </div>

      {/* Suspend modal */}
      {suspendTarget && (
        <SuspendModal
          user={suspendTarget}
          onConfirm={confirmSuspend}
          onClose={() => setSuspendTarget(null)}
        />
      )}

      {/* Profile drawer */}
      {viewUserId && (
        <ProfileDrawer
          userId={viewUserId}
          onClose={() => setViewUserId(null)}
          onSuspend={u => { setViewUserId(null); setSuspendTarget(u); }}
          onReinstate={reinstate}
          onDelete={del}
        />
      )}
    </div>
  );
};

export default UserManagement;
