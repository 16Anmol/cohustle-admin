import { useState, useEffect } from "react";
import { Bell, Megaphone, Download } from "lucide-react";
import { adminApi, AdminAnnouncement } from "../lib/adminApi";
import { useToast } from "@/lib/toast";
import { Spinner, Empty, SectionHeader, Btn, ACard } from "../components/AdminUI";
import { useAdminAuth } from "../context/AdminAuthContext";

// ─── Announcements ────────────────────────────────────────────────────────────
export const Announcements = () => {
  const { toast } = useToast();
  const [items,   setItems]   = useState<AdminAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg,     setMsg]     = useState("");
  const [target,  setTarget]  = useState<"all"|"startup"|"freelancer">("all");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    adminApi.getAnnouncements()
      .then(({ announcements }) => setItems(announcements))
      .catch(() => toast({ title: "Failed to load", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, []);

  const send = async () => {
    if (!msg.trim()) return;
    setSending(true);
    try {
      const { announcement } = await adminApi.sendAnnouncement(msg.trim(), target);
      setItems(prev => [announcement, ...prev]);
      setMsg("");
      toast({ title: "📢 Announcement sent" });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally { setSending(false); }
  };

  return (
    <div className="space-y-6 fadein">
      <SectionHeader title="Announcements" sub="Send platform-wide messages to users. Saved to database." />

      {/* Compose */}
      <ACard className="p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-[12px] font-600 text-slate-600 mb-2">Send to</label>
            <div className="flex gap-2">
              {(["all","startup","freelancer"] as const).map(t => (
                <button key={t} onClick={() => setTarget(t)}
                  className={`px-4 py-1.5 rounded-lg text-[12.5px] font-500 border transition-all capitalize ${
                    target === t
                      ? "bg-blue-600 text-white border-blue-700 shadow-sm"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  }`}>
                  {t === "all" ? "All users" : `${t}s`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-600 text-slate-600 mb-2">Message</label>
            <textarea
              rows={4} value={msg} onChange={e => setMsg(e.target.value)}
              placeholder="Write your announcement…"
              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-[13px] text-slate-800 placeholder:text-slate-400 resize-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>

          <Btn variant="primary" size="md" disabled={!msg.trim() || sending} onClick={send} className="w-full justify-center">
            <Megaphone className="h-4 w-4" />
            {sending ? "Sending…" : "Send Announcement"}
          </Btn>
        </div>
      </ACard>

      {/* History */}
      <div>
        <p className="text-[11px] font-700 uppercase tracking-widest text-slate-400 mb-3">Previous announcements</p>
        {loading ? <Spinner /> : items.length === 0 ? (
          <Empty icon={Bell} text="No announcements sent yet." />
        ) : (
          <div className="space-y-2">
            {items.map(a => (
              <ACard key={a._id} className="px-5 py-4 card-hover flex items-start gap-4">
                <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                  <Bell className="h-4 w-4 text-blue-500" strokeWidth={1.75} />
                </div>
                <div className="flex-1">
                  <p className="text-[13px] text-slate-800">{a.message}</p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="text-[11px] text-slate-400">{new Date(a.createdAt).toLocaleString()}</span>
                    <span className="text-[11px] bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded-full capitalize">
                      {a.target === "all" ? "All users" : `${a.target}s`}
                    </span>
                  </div>
                </div>
              </ACard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Settings ─────────────────────────────────────────────────────────────────
export const AdminSettings = () => {
  const { toast } = useToast();
  const { user }  = useAdminAuth();
  const [maint,   setMaint]   = useState(false);
  const [signups, setSignups] = useState(true);

  const toggle = (label: string, val: boolean) => {
    toast({ title: `${label} turned ${val ? "ON" : "OFF"}` });
  };

  return (
    <div className="space-y-5 fadein">
      <SectionHeader title="Platform Settings" sub="Control platform-wide features and toggles." />

      <div className="space-y-3">
        {/* Toggles */}
        {[
          { label: "Maintenance Mode", desc: "Temporarily disable the platform for all users.", val: maint, set: setMaint, danger: true },
          { label: "Allow New Signups", desc: "When off, no new accounts can be created.", val: signups, set: setSignups, danger: false },
        ].map(s => (
          <ACard key={s.label} className={`px-5 py-4 flex items-center justify-between ${s.danger && s.val ? "border-red-200 bg-red-50/40" : ""}`}>
            <div>
              <p className="text-[13.5px] font-600 text-slate-900">{s.label}</p>
              <p className="text-[12px] text-slate-500 mt-0.5">{s.desc}</p>
            </div>
            <button onClick={() => { s.set(!s.val); toggle(s.label, !s.val); }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-300 ${
                s.val ? (s.danger ? "bg-red-500" : "bg-blue-600") : "bg-slate-200"
              }`}>
              <span className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform ${s.val ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </ACard>
        ))}

        {/* Admin info */}
        <ACard className="px-5 py-4">
          <p className="text-[13.5px] font-600 text-slate-900">Admin Access</p>
          <p className="text-[12px] text-slate-500 mt-1">
            Set via <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 text-[11.5px]">ADMIN_SECRET_KEY</code> in backend <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 text-[11.5px]">.env</code> and matched by <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 text-[11.5px]">VITE_ADMIN_SECRET_KEY</code> here.
          </p>
          <p className="text-[12px] text-slate-400 mt-2">
            Signed in as <span className="text-slate-700 font-600">{user?.userId}</span>
          </p>
        </ACard>

        {/* Danger zone */}
        <ACard className="px-5 py-4 border-red-200 bg-red-50/30">
          <p className="text-[13.5px] font-600 text-red-700 mb-1">Danger Zone</p>
          <p className="text-[12px] text-slate-500 mb-3">Irreversible actions. Proceed with caution.</p>
          <Btn variant="danger" onClick={() => toast({ title: "Export not wired — add your endpoint" })}>
            <Download className="h-3.5 w-3.5" /> Export All Data
          </Btn>
        </ACard>
      </div>
    </div>
  );
};
