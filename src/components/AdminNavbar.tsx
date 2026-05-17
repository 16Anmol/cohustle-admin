import { Shield, LogOut, ChevronDown } from "lucide-react";
import { useAdminAuth } from "@/context/AdminAuthContext";

const AdminNavbar = () => {
  const { user, signOut } = useAdminAuth();

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-5 gap-4 sticky top-0 z-40 shadow-sm">
      {/* Logo */}
      <div className="flex items-center gap-2.5 select-none">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 shadow-sm">
          <Shield className="h-4 w-4 text-white" strokeWidth={2} />
        </div>
        <span className="text-[14px] font-700 text-slate-900 tracking-tight">CoHustle</span>
        <span className="text-[11px] font-600 text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
          Admin
        </span>
      </div>

      {/* Divider */}
      <div className="h-5 w-px bg-slate-200 mx-1" />

      {/* Port indicator */}
      <span className="text-[11px] text-slate-400 hidden sm:block">Port 6053</span>

      <div className="flex-1" />

      {/* User */}
      {user && (
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex flex-col items-end mr-1">
            <span className="text-[13px] font-600 text-slate-800">{user.userId}</span>
            <span className="text-[10px] text-slate-400 leading-none mt-0.5">Administrator</span>
          </div>
          <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-[13px] font-700 ring-2 ring-blue-100 select-none">
            A
          </div>
          <button
            onClick={signOut}
            title="Sign out"
            className="flex items-center gap-1.5 text-[12px] text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors px-2.5 py-1.5 rounded-lg ml-1 border border-transparent hover:border-red-100"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
            <span className="hidden sm:inline font-500">Sign out</span>
          </button>
        </div>
      )}
    </header>
  );
};

export default AdminNavbar;
