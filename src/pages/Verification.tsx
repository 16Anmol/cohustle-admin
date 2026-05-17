import { useState, useEffect } from "react";
import {
  CheckCircle2, XCircle, RefreshCw, ExternalLink, AlertCircle,
  FileText, UserCheck, Ban, X, AlertTriangle, ShieldCheck, Bell,
  Building2, Briefcase, Clock, Eye,
} from "lucide-react";
import { adminApi, VerificationEntry } from "../lib/adminApi";
import { useToast } from "@/lib/toast";
import {
  Spinner, Empty, Avatar, VerBadge, SectionHeader, Btn, ACard,
} from "../components/AdminUI";

// ─── Doc status chip ───────────────────────────────────────────────────────────
const DocChip = ({ label, url }: { label: string; url?: string | null }) => {
  if (url) {
    return (
      <a href={url} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 text-[11.5px] font-500 hover:bg-emerald-100 transition-colors group">
        <CheckCircle2 className="h-3 w-3 shrink-0" />
        {label}
        <ExternalLink className="h-2.5 w-2.5 opacity-50 group-hover:opacity-100" />
      </a>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 text-red-600 text-[11.5px] font-500">
      <XCircle className="h-3 w-3 shrink-0" />
      {label} — missing
    </span>
  );
};

// ─── Doc progress bar ──────────────────────────────────────────────────────────
const DocProgress = ({ uploaded, required }: { uploaded: number; required: number }) => {
  const pct = required > 0 ? Math.round((uploaded / required) * 100) : 0;
  const allDone = uploaded === required;
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${allDone ? "bg-emerald-500" : uploaded > 0 ? "bg-amber-400" : "bg-red-300"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-[11px] font-600 ${allDone ? "text-emerald-600" : "text-amber-600"}`}>
        {uploaded}/{required} docs
      </span>
    </div>
  );
};

// ─── Reject / action modal ─────────────────────────────────────────────────────
const ActionModal = ({
  entry, mode, onConfirm, onClose,
}: {
  entry: VerificationEntry;
  mode: "reject" | "suspend";
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) => {
  const [reason, setReason] = useState(
    mode === "suspend" && entry.docsMissing > 0
      ? "Documents not uploaded within the required timeframe. Please upload valid identity proof and required documents to regain access."
      : mode === "suspend"
      ? "Suspicious or tampered documents detected. Your account has been suspended pending review."
      : ""
  );

  const title = mode === "reject" ? "Reject Verification" : "Suspend Account";
  const confirmLabel = mode === "reject" ? "Confirm Rejection" : "Suspend Account";
  const isSuspend = mode === "suspend";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4"
      onClick={onClose}>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card-lg w-full max-w-md fadein"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between p-5 border-b border-slate-100">
          <div>
            <h2 className="text-[15px] font-700 text-slate-900">{title}</h2>
            <p className="text-[12.5px] text-slate-500 mt-0.5">{entry.fullName} · {entry.email}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isSuspend && (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" strokeWidth={2} />
              <p className="text-[12.5px] text-amber-800 leading-relaxed">
                This user will be <strong>blocked from applying to tasks and collab pitches</strong> until reinstated.
                The reason will be shown on their dashboard.
              </p>
            </div>
          )}

          {/* Quick reason presets */}
          {isSuspend && (
            <div>
              <p className="text-[11px] font-600 text-slate-500 uppercase tracking-wide mb-2">Quick reasons</p>
              <div className="flex flex-col gap-1.5">
                {[
                  "Documents not uploaded — please upload valid identity proof to regain access.",
                  "Tampered or invalid documents submitted. Account suspended pending review.",
                  "Documents appear fraudulent or unverifiable. Contact support to appeal.",
                ].map(preset => (
                  <button key={preset} onClick={() => setReason(preset)}
                    className={`text-left text-[12px] px-3 py-2 rounded-lg border transition-all ${
                      reason === preset
                        ? "border-blue-400 bg-blue-50 text-blue-800"
                        : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                    }`}>
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-600 text-slate-600 mb-1.5">
              {isSuspend ? "Reason (shown to user)" : "Rejection reason"} <span className="text-red-500">*</span>
            </label>
            <textarea rows={3} value={reason} onChange={e => setReason(e.target.value)}
              placeholder="Enter the reason…"
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-[13px] text-slate-800 placeholder:text-slate-400 resize-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
          </div>

          <div className="flex gap-2.5 pt-1">
            <Btn variant="outline" size="md" className="flex-1 justify-center" onClick={onClose}>Cancel</Btn>
            <button disabled={!reason.trim()} onClick={() => onConfirm(reason.trim())}
              className={`flex-1 flex items-center justify-center gap-2 text-white text-[13px] font-600 py-2 rounded-lg border disabled:opacity-40 disabled:cursor-not-allowed transition-all ${
                isSuspend
                  ? "bg-red-600 border-red-700 hover:bg-red-700"
                  : "bg-slate-800 border-slate-900 hover:bg-slate-700"
              }`}>
              {isSuspend ? <Ban className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Detail drawer ─────────────────────────────────────────────────────────────
const DetailDrawer = ({
  entry, onClose, onApprove, onReject, onMoreInfo, onSuspend, acting,
}: {
  entry: VerificationEntry;
  onClose: () => void;
  onApprove: () => void;
  onReject: (reason: string) => void;
  onMoreInfo: () => void;
  onSuspend: (reason: string) => void;
  onReinstate: () => void;
  acting: boolean;
}) => {
  const [modal, setModal] = useState<"reject" | "suspend" | null>(null);
  const sp = entry.role === "startup"    ? entry.profile : null;
  const fp = entry.role === "freelancer" ? entry.profile : null;

  const startupDocs = [
    { label: "Identity Proof",   url: sp?.identityProof },
    { label: "Company Document", url: sp?.companyDocument },
    { label: "Pitch Deck",       url: sp?.pitchDeck },
  ];
  const freelancerDocs = [
    { label: "Identity Proof", url: fp?.identityProof },
    { label: "Resume / CV",    url: fp?.resumeLink },
  ];
  const docs = entry.role === "startup" ? startupDocs : freelancerDocs;

  return (
    <>
      <div className="fixed inset-0 z-40 flex" onClick={onClose}>
        <div className="flex-1 bg-slate-900/30 backdrop-blur-sm" />
        <div className="w-full max-w-lg bg-white shadow-card-lg flex flex-col overflow-y-auto fadein"
          onClick={e => e.stopPropagation()}>

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
            <h2 className="text-[15px] font-700 text-slate-900">Document Review</h2>
            <button onClick={onClose}
              className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 px-6 py-5 space-y-6">

            {/* Identity */}
            <div className="flex items-start gap-4">
              <Avatar name={entry.fullName} avatar={entry.avatar} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[15px] font-700 text-slate-900">{entry.profile?.startupName ?? entry.fullName}</p>
                  <VerBadge status={entry.verificationStatus} />
                </div>
                <p className="text-[12.5px] text-slate-500 mt-0.5">{entry.fullName} · {entry.email}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className={`text-[11px] font-600 px-2.5 py-0.5 rounded-full capitalize ${
                    entry.role === "startup"
                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                      : "bg-violet-50 text-violet-700 border border-violet-200"
                  }`}>
                    {entry.role === "startup" ? "🏢" : "💼"} {entry.role}
                  </span>
                  {entry.suspended && (
                    <span className="text-[10.5px] bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded-full font-600">Suspended</span>
                  )}
                  <DocProgress uploaded={entry.docsUploaded} required={entry.docsRequired} />
                </div>
              </div>
            </div>

            {/* Doc missing warning */}
            {entry.docsMissing > 0 && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3.5">
                <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" strokeWidth={2} />
                <div>
                  <p className="text-[12.5px] font-600 text-red-800">
                    {entry.docsMissing} required document{entry.docsMissing > 1 ? "s" : ""} not uploaded
                  </p>
                  <p className="text-[12px] text-red-700 mt-0.5">
                    You can request info or suspend this account until documents are provided.
                  </p>
                </div>
              </div>
            )}

            {/* Profile details */}
            {sp && (
              <div>
                <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-3">Startup Details</p>
                <div className="bg-slate-50 rounded-xl border border-slate-100 divide-y divide-slate-100">
                  {[
                    ["Startup Name",  sp.startupName],
                    ["Industry",      sp.industry],
                    ["Funding Stage", sp.fundingStage],
                    ["Team Size",     sp.teamSize],
                    ["Location",      sp.location],
                    ["Website",       sp.website],
                    ["LinkedIn",      sp.linkedinPage],
                  ].filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className="flex items-start justify-between px-4 py-2.5 gap-4">
                      <span className="text-[12px] text-slate-500 shrink-0">{k}</span>
                      {k === "Website" || k === "LinkedIn" ? (
                        <a href={v as string} target="_blank" rel="noreferrer"
                          className="text-[12.5px] text-blue-600 hover:underline flex items-center gap-1 text-right">
                          {v} <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-[12.5px] text-slate-800 font-500 text-right">{v as string}</span>
                      )}
                    </div>
                  ))}
                </div>
                {sp.description && (
                  <div className="mt-3 bg-slate-50 rounded-xl border border-slate-100 px-4 py-3">
                    <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-1">Description</p>
                    <p className="text-[13px] text-slate-700 leading-relaxed">{sp.description}</p>
                  </div>
                )}
              </div>
            )}

            {fp && (
              <div>
                <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-3">Freelancer Details</p>
                <div className="bg-slate-50 rounded-xl border border-slate-100 divide-y divide-slate-100">
                  {[
                    ["Experience",   fp.experience],
                    ["Location",     fp.location],
                    ["Availability", fp.availability],
                    ["Hourly Rate",  fp.hourlyRate ? `₹${fp.hourlyRate}/hr` : null],
                    ["Portfolio",    fp.portfolioLink],
                    ["GitHub",       fp.githubLink],
                    ["LinkedIn",     fp.linkedinLink],
                  ].filter(([, v]) => v).map(([k, v]) => (
                    <div key={k as string} className="flex items-start justify-between px-4 py-2.5 gap-4">
                      <span className="text-[12px] text-slate-500 shrink-0">{k as string}</span>
                      {["Portfolio", "GitHub", "LinkedIn"].includes(k as string) ? (
                        <a href={v as string} target="_blank" rel="noreferrer"
                          className="text-[12.5px] text-blue-600 hover:underline flex items-center gap-1 text-right">
                          {v as string} <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-[12.5px] text-slate-800 font-500 text-right">{v as string}</span>
                      )}
                    </div>
                  ))}
                </div>
                {fp.bio && (
                  <div className="mt-3 bg-slate-50 rounded-xl border border-slate-100 px-4 py-3">
                    <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-1">Bio</p>
                    <p className="text-[13px] text-slate-700 leading-relaxed">{fp.bio}</p>
                  </div>
                )}
                {fp.skills?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-2">Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {fp.skills.map((s: string) => (
                        <span key={s} className="text-[11.5px] bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-500">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Documents */}
            <div>
              <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-3">
                Submitted Documents
                <span className="ml-2 text-slate-300 normal-case tracking-normal font-400">
                  — click to open in new tab and verify
                </span>
              </p>
              <div className="space-y-2">
                {docs.map(doc => (
                  <div key={doc.label}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                      doc.url
                        ? "border-emerald-200 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                        : "border-red-200 bg-red-50"
                    }`}>
                    <div className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                        doc.url ? "bg-emerald-600" : "bg-red-200"
                      }`}>
                        <FileText className={`h-4 w-4 ${doc.url ? "text-white" : "text-red-400"}`} />
                      </div>
                      <div>
                        <p className={`text-[13px] font-600 ${doc.url ? "text-emerald-800" : "text-red-700"}`}>
                          {doc.label}
                        </p>
                        <p className={`text-[11px] ${doc.url ? "text-emerald-600" : "text-red-500"}`}>
                          {doc.url ? "Uploaded — click to verify" : "Not uploaded yet"}
                        </p>
                      </div>
                    </div>
                    {doc.url ? (
                      <a href={doc.url} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1.5 text-[12px] text-emerald-700 font-500 hover:text-emerald-900 transition-colors">
                        Open <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-[11.5px] text-red-400 font-500">Missing</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Rejection reason if already rejected */}
            {entry.verificationRejectionReason && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
                <p className="text-[10.5px] font-600 text-slate-400 uppercase tracking-wide mb-1">Previous Rejection Reason</p>
                <p className="text-[13px] text-slate-700">{entry.verificationRejectionReason}</p>
              </div>
            )}

            {/* Suspension reason */}
            {entry.suspended && (entry as any).suspensionReason && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3.5">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" strokeWidth={2} />
                <div>
                  <p className="text-[12.5px] font-600 text-red-800">Account suspended</p>
                  <p className="text-[12.5px] text-red-700 mt-0.5">{(entry as any).suspensionReason}</p>
                </div>
              </div>
            )}
          </div>

          {/* Action bar */}
          <div className="px-6 py-4 border-t border-slate-100 bg-white sticky bottom-0 flex items-center gap-2 flex-wrap">
            {entry.verificationStatus === "pending" && (
              <>
                <Btn variant="success" disabled={acting} onClick={onApprove}>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                </Btn>
                <Btn variant="outline" disabled={acting} onClick={onMoreInfo}>
                  <RefreshCw className="h-3.5 w-3.5" /> Need Info
                </Btn>
                <button disabled={acting} onClick={() => setModal("reject")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-500 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all border border-slate-200">
                  <XCircle className="h-3.5 w-3.5" /> Reject
                </button>
              </>
            )}
            {entry.suspended ? (
              <>
                {/* Reinstate — show when suspended user has uploaded at least one doc */}
                {entry.docsUploaded > 0 && (
                  <button onClick={() => onReinstate()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-600 text-emerald-700 border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-all">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Reinstate Account
                  </button>
                )}
                <button onClick={() => setModal("suspend")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-500 text-red-600 border border-red-100 hover:border-red-200 hover:bg-red-50 rounded-lg transition-all">
                  <Ban className="h-3.5 w-3.5" /> Edit Suspension
                </button>
              </>
            ) : (
              <button onClick={() => setModal("suspend")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-500 text-red-600 border border-red-100 hover:border-red-200 hover:bg-red-50 rounded-lg transition-all">
                <Ban className="h-3.5 w-3.5" /> Suspend Account
              </button>
            )}
            <div className="flex-1" />
            <Btn variant="outline" onClick={onClose}>Close</Btn>
          </div>
        </div>
      </div>

      {modal && (
        <ActionModal
          entry={entry}
          mode={modal}
          onClose={() => setModal(null)}
          onConfirm={reason => {
            if (modal === "reject")  onReject(reason);
            if (modal === "suspend") onSuspend(reason);
            setModal(null);
          }}
        />
      )}
    </>
  );
};

// ─── Main Verification page ────────────────────────────────────────────────────
const Verification = () => {
  const { toast } = useToast();
  const [items,    setItems]    = useState<VerificationEntry[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [roleF,    setRoleF]    = useState("");
  const [docF,          setDocF]          = useState("all");
  const [showNeedsReview, setShowNeedsReview] = useState(false);
  const [selected,      setSelected]      = useState<VerificationEntry | null>(null);
  const [acting,   setActing]   = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { verifications } = await adminApi.getVerifications({
        role:      roleF || undefined,
        docStatus: docF !== "all" ? docF : undefined,
      });
      setItems(verifications);
    } catch { toast({ title: "Failed to load", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); setShowNeedsReview(false); }, [roleF, docF]);

  const patchItem = (id: string, patch: Partial<VerificationEntry>) =>
    setItems(prev => prev.map(v => v._id === id ? { ...v, ...patch } : v));

  const doApprove = async () => {
    if (!selected) return;
    setActing(true);
    try {
      await adminApi.approve(selected._id);
      patchItem(selected._id, { verificationStatus: "approved" });
      setSelected(null);
      toast({ title: "✅ Startup approved" });
    } catch (e: any) { toast({ title: "Error", description: e.message, variant: "destructive" }); }
    finally { setActing(false); }
  };

  const doReject = async (reason: string) => {
    if (!selected) return;
    setActing(true);
    try {
      await adminApi.reject(selected._id, reason);
      patchItem(selected._id, { verificationStatus: "rejected", verificationRejectionReason: reason });
      setSelected(null);
      toast({ title: "❌ Verification rejected" });
    } catch (e: any) { toast({ title: "Error", description: e.message, variant: "destructive" }); }
    finally { setActing(false); }
  };

  const doMoreInfo = async () => {
    if (!selected) return;
    setActing(true);
    try {
      await adminApi.moreInfo(selected._id);
      patchItem(selected._id, { verificationStatus: "more_info" });
      setSelected(null);
      toast({ title: "ℹ️ Info requested from user" });
    } catch (e: any) { toast({ title: "Error", description: e.message, variant: "destructive" }); }
    finally { setActing(false); }
  };

  const doSuspend = async (reason: string) => {
    if (!selected) return;
    setActing(true);
    try {
      await adminApi.suspendUser(selected._id, true, reason);
      patchItem(selected._id, { suspended: true, suspensionReason: reason } as any);
      setSelected(null);
      toast({ title: `${selected.fullName} has been suspended` });
    } catch (e: any) { toast({ title: "Error", description: e.message, variant: "destructive" }); }
    finally { setActing(false); }
  };

  const doReinstate = async () => {
    if (!selected) return;
    setActing(true);
    try {
      await adminApi.suspendUser(selected._id, false, "");
      patchItem(selected._id, { suspended: false, suspensionReason: "" } as any);
      setSelected(null);
      toast({ title: `✅ ${selected.fullName} has been reinstated` });
    } catch (e: any) { toast({ title: "Error", description: e.message, variant: "destructive" }); }
    finally { setActing(false); }
  };

  const missingCount     = items.filter(v => v.docsMissing > 0).length;
  const uploadedCount    = items.filter(v => v.docsMissing === 0).length;
  // Suspended users who uploaded at least one doc — ready for admin review
  const needsReviewList  = items.filter(v => v.suspended && v.docsUploaded > 0);
  const needsReviewCount = needsReviewList.length;
  // Which list to actually render
  const displayItems     = showNeedsReview ? needsReviewList : items;

  return (
    <div className="fadein">
      <SectionHeader
        title="Document Verification"
        sub="Review all onboarded users — startups and freelancers. Check documents, verify details, suspend if needed."
      >
        <Btn variant="outline" onClick={load}><RefreshCw className="h-3.5 w-3.5" /> Refresh</Btn>
      </SectionHeader>

      {/* Summary strip */}
      <div className="flex gap-3 mb-5 flex-wrap">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl border text-[12.5px] font-500 bg-red-50 border-red-200 text-red-700">
          <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2} />
          <span className="font-700">{missingCount}</span> Missing docs
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl border text-[12.5px] font-500 bg-emerald-50 border-emerald-200 text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
          <span className="font-700">{uploadedCount}</span> Docs uploaded
        </div>
        {/* Needs Review — suspended users who uploaded docs, clickable filter */}
        {needsReviewCount > 0 && (
          <button
            onClick={() => setShowNeedsReview(v => !v)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[12.5px] font-600 transition-colors ${showNeedsReview ? "bg-amber-200 border-amber-400 text-amber-900 ring-2 ring-amber-400 ring-offset-1" : "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"}`}
          >
            <Bell className="h-3.5 w-3.5" strokeWidth={2} />
            <span className="font-700">{needsReviewCount}</span>
            suspended user{needsReviewCount > 1 ? "s" : ""} uploaded docs — review to reinstate
          </button>
        )}
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl border text-[12.5px] font-500 bg-slate-50 border-slate-200 text-slate-600">
          <UserCheck className="h-3.5 w-3.5" strokeWidth={2} />
          <span className="font-700">{items.length}</span> Total shown
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        {/* Role */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
          {[{ label: "All roles", value: "" }, { label: "🏢 Startups", value: "startup" }, { label: "💼 Freelancers", value: "freelancer" }].map(o => (
            <button key={o.value} onClick={() => setRoleF(o.value)}
              className={`px-3 py-1.5 rounded-md text-[12px] font-500 transition-all ${roleF === o.value ? "bg-white text-slate-900 shadow-card font-600" : "text-slate-500 hover:text-slate-700"}`}>
              {o.label}
            </button>
          ))}
        </div>

        {/* Doc status */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
          {[{ label: "All docs", value: "all" }, { label: "Missing docs", value: "missing" }, { label: "Docs uploaded", value: "uploaded" }].map(o => (
            <button key={o.value} onClick={() => setDocF(o.value)}
              className={`px-3 py-1.5 rounded-md text-[12px] font-500 transition-all ${docF === o.value ? "bg-white text-slate-900 shadow-card font-600" : "text-slate-500 hover:text-slate-700"}`}>
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="space-y-2.5">
        {loading ? <Spinner /> : items.length === 0 ? (
          <Empty icon={UserCheck} text={showNeedsReview ? "No suspended users have uploaded documents yet." : "No users match the current filters."} />
        ) : displayItems.map(v => (
          <ACard key={v._id}
            className={`p-5 card-hover cursor-pointer ${
              v.docsMissing > 0 ? "border-red-200 bg-red-50/20"
              : v.suspended    ? "border-orange-200 bg-orange-50/20"
              : ""
            }`}
            onClick={() => setSelected(v)}>
            <div className="flex items-start justify-between gap-4 flex-wrap">

              <div className="flex items-start gap-3">
                <Avatar name={v.fullName} avatar={v.avatar} />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[13.5px] font-600 text-slate-900">
                      {v.profile?.startupName ?? v.fullName}
                    </p>
                    <VerBadge status={v.verificationStatus} />
                    {v.suspended && (
                      <span className="text-[10.5px] bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded-full font-600">Suspended</span>
                    )}
                  </div>
                  <p className="text-[12px] text-slate-400 mt-0.5">{v.fullName} · {v.email}</p>

                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className={`text-[11px] font-600 px-2 py-0.5 rounded-full capitalize ${
                      v.role === "startup"
                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                        : "bg-violet-50 text-violet-700 border border-violet-200"
                    }`}>
                      {v.role === "startup" ? "🏢" : "💼"} {v.role}
                    </span>
                    {v.profile?.industry && <span className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md">{v.profile.industry}</span>}
                    {v.profile?.experience && <span className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md">{v.profile.experience}</span>}
                    <span className="text-[11px] text-slate-300">Joined {new Date(v.createdAt).toLocaleDateString()}</span>
                  </div>

                  {/* Doc chips */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {v.role === "startup" ? (
                      <>
                        <DocChip label="Identity Proof"   url={v.profile?.identityProof} />
                        <DocChip label="Company Doc"      url={v.profile?.companyDocument} />
                      </>
                    ) : (
                      <>
                        <DocChip label="Identity Proof" url={v.profile?.identityProof} />
                        <DocChip label="Resume / CV"    url={v.profile?.resumeLink} />
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap" onClick={e => e.stopPropagation()}>
                <Btn variant="outline" size="sm" onClick={() => setSelected(v)}>
                  <Eye className="h-3.5 w-3.5" /> Review
                </Btn>
                {v.verificationStatus === "pending" && (
                  <Btn variant="success" size="sm" onClick={async () => {
                    try {
                      await adminApi.approve(v._id);
                      patchItem(v._id, { verificationStatus: "approved" });
                      toast({ title: "✅ Approved" });
                    } catch {}
                  }}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </Btn>
                )}
                {v.suspended ? (
                  /* Suspended — show reinstate if at least one doc uploaded */
                  v.docsUploaded > 0 ? (
                    <button onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        await adminApi.suspendUser(v._id, false, "");
                        patchItem(v._id, { suspended: false, suspensionReason: "" } as any);
                        toast({ title: `✅ ${v.fullName} reinstated` });
                      } catch {}
                    }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] font-600 text-emerald-700 border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-all">
                      <CheckCircle2 className="h-3 w-3" /> Reinstate
                    </button>
                  ) : null
                ) : (
                  <button onClick={() => setSelected(v)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] font-500 text-red-600 border border-red-100 hover:border-red-200 hover:bg-red-50 rounded-lg transition-all">
                    <Ban className="h-3 w-3" /> Suspend
                  </button>
                )}
              </div>
            </div>
          </ACard>
        ))}
      </div>

      {/* Detail drawer */}
      {selected && (
        <DetailDrawer
          entry={selected}
          onClose={() => setSelected(null)}
          onApprove={doApprove}
          onReject={doReject}
          onMoreInfo={doMoreInfo}
          onSuspend={doSuspend}
          onReinstate={doReinstate}
          acting={acting}
        />
      )}
    </div>
  );
};

export default Verification;
