import { useState, useEffect } from "react";
import { AdminAuthProvider, useAdminAuth } from "@/context/AdminAuthContext";
import AdminNavbar from "@/components/AdminNavbar";
import AdminSidebar, { AdminTab } from "@/components/AdminSidebar";
import { Toaster } from "@/lib/toast";

import Dashboard      from "@/pages/Dashboard";
import Verification   from "@/pages/Verification";
import UserManagement from "@/pages/UserManagement";
import { Problems, Applications, CollabRequests, Reports } from "@/pages/ContentPages";

import { adminApi, AdminStats } from "@/lib/adminApi";
import { Shield, Eye, EyeOff, Lock, User, AlertCircle } from "lucide-react";

// ─── Login ────────────────────────────────────────────────────────────────────
const LoginScreen = () => {
  const { login } = useAdminAuth();
  const [userId,  setUserId]  = useState("");
  const [pw,      setPw]      = useState("");
  const [showPw,  setShowPw]  = useState(false);
  const [error,   setError]   = useState("");
  const [shaking, setShaking] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!login(userId.trim(), pw)) {
      setError("Incorrect user ID or password.");
      setShaking(true);
      setTimeout(() => setShaking(false), 400);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-[360px]">
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 mb-5 shadow-lg shadow-blue-200">
            <Shield className="h-7 w-7 text-white" strokeWidth={2} />
          </div>
          <h1 className="text-[22px] font-700 text-slate-900 tracking-tight">Admin Panel</h1>
          <p className="text-[13px] text-slate-500 mt-1">CoHustle · Restricted access</p>
        </div>

        <form onSubmit={submit}
          className={`bg-white rounded-2xl border border-slate-200 shadow-card-lg p-7 ${shaking ? "shake" : ""}`}>
          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-lg px-3.5 py-3 mb-5">
              <AlertCircle className="h-4 w-4 text-red-500 shrink-0" strokeWidth={2} />
              <p className="text-[12.5px] text-red-700 font-500">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-[12px] font-600 text-slate-600 mb-1.5">User ID</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-350" strokeWidth={1.75} />
                <input type="text" value={userId} onChange={e => setUserId(e.target.value)}
                  placeholder="Enter user ID" required autoComplete="username"
                  className="w-full pl-9 pr-4 py-2.5 text-[13.5px] bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-600 text-slate-600 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-350" strokeWidth={1.75} />
                <input type={showPw ? "text" : "password"} value={pw} onChange={e => setPw(e.target.value)}
                  placeholder="Enter password" required autoComplete="current-password"
                  className="w-full pl-9 pr-10 py-2.5 text-[13.5px] bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
                <button type="button" onClick={() => setShowPw(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  {showPw ? <EyeOff className="h-4 w-4" strokeWidth={1.75} /> : <Eye className="h-4 w-4" strokeWidth={1.75} />}
                </button>
              </div>
            </div>
          </div>

          <button type="submit"
            className="mt-6 w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-[13.5px] font-600 py-2.5 rounded-lg transition-all shadow-sm shadow-blue-200">
            <Shield className="h-4 w-4" strokeWidth={2} />
            Sign in
          </button>
        </form>

        <p className="text-center text-[11px] text-slate-400 mt-5">Port 6053 · CoHustle Admin Console</p>
      </div>
    </div>
  );
};

// ─── Shell ────────────────────────────────────────────────────────────────────
const AdminShell = () => {
  const [tab,          setTab]         = useState<AdminTab>("dashboard");
  const [stats,        setStats]       = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading]= useState(true);

  const refreshStats = () => {
    setStatsLoading(true);
    adminApi.getStats()
      .then(({ stats: s }) => setStats(s))
      .catch(() => {})
      .finally(() => setStatsLoading(false));
  };

  useEffect(() => { refreshStats(); }, []);

  const goto = (t: AdminTab) => { setTab(t); refreshStats(); };

  const badges = {
    verification: stats?.pendingVerifications ?? 0,
    reports:      stats?.openReports ?? 0,
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNavbar />
      <div className="flex">
        <AdminSidebar active={tab} onChange={setTab} badges={badges} />
        <main className="flex-1 p-6 md:p-8 overflow-x-hidden min-h-[calc(100vh-56px)]">
          {tab === "dashboard"    && <Dashboard stats={stats} loading={statsLoading} goto={goto} />}
          {tab === "verification" && <Verification />}
          {tab === "users"        && <UserManagement />}
          {tab === "problems"     && <Problems />}
          {tab === "applications" && <Applications />}
          {tab === "reports"      && <Reports />}
          {tab === "collab"       && <CollabRequests />}
        </main>
      </div>
    </div>
  );
};

const Gate = () => {
  const { user } = useAdminAuth();
  return user ? <AdminShell /> : <LoginScreen />;
};

const App = () => (
  <AdminAuthProvider>
    <Gate />
    <Toaster />
  </AdminAuthProvider>
);

export default App;
