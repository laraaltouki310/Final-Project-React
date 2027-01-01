import { useState } from "react";
import {
  BarChart3, Bell, ChevronDown, Home, LayoutDashboard, LogOut, Menu, Moon, ReceiptText,
  Settings, Sun, Target, X,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useFinance } from "../contexts/FinanceContext";
import { useTheme } from "../contexts/ThemeContext";
import { Brand } from "./Brand";

const links = [
  { to: "/app", label: "نظرة عامة", icon: LayoutDashboard, end: true },
  { to: "/app/transactions", label: "المصاريف", icon: ReceiptText },
  { to: "/app/budgets", label: "الميزانيات", icon: Target },
  { to: "/app/reports", label: "التقارير", icon: BarChart3 },
  { to: "/app/settings", label: "الإعدادات", icon: Settings },
];

export function AppLayout() {
  const { user, signOut } = useAuth();
  const { notifications, markNotificationsRead } = useFinance();
  const { dark, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const navigate = useNavigate();
  const unread = notifications.filter((item) => !item.read).length;

  const sidebar = (
    <aside className="sidebar">
      <div className="flex items-center justify-between px-7 pt-7">
        <Brand />
        <button className="icon-button md:hidden" onClick={() => setMobileOpen(false)} aria-label="إغلاق القائمة"><X size={19} /></button>
      </div>
      <div className="mx-5 mt-9 rounded-2xl bg-forest/[.06] p-4 dark:bg-white/[.06]">
        <div className="mb-2 flex items-center justify-between text-xs text-ink-muted dark:text-white/55"><span>مساحتك المالية</span><span className="h-2 w-2 rounded-full bg-[#ffd60a]" /></div>
        <p className="text-sm font-semibold text-forest dark:text-cream">كل خطوة تصنع فرقاً</p>
        <p className="mt-1 text-[11px] leading-5 text-ink-muted dark:text-white/55">تابعي مصاريفك وامنحي أهدافك مساحة للنمو.</p>
      </div>
      <nav className="mt-8 space-y-1 px-4">
        <p className="mb-3 px-3 text-[10px] font-semibold tracking-[.15em] text-ink-muted/70 dark:text-white/35">القائمة الرئيسية</p>
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto border-t border-forest/10 p-4 dark:border-white/10">
        <button onClick={() => { signOut(); navigate("/login"); }} className="nav-link w-full text-ink-muted dark:text-white/60"><LogOut size={18} /><span>تسجيل الخروج</span></button>
        <div className="mt-3 flex items-center gap-3 px-3 py-2">
          <div className="avatar">{user?.name.charAt(0)}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{user?.name}</p><p className="truncate text-[10px] text-ink-muted dark:text-white/45">حساب شخصي</p></div>
          <ChevronDown size={15} className="text-ink-muted" />
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink transition-colors dark:bg-[#10251f] dark:text-[#f3ead8]">
      {mobileOpen && <button className="mobile-backdrop md:hidden" onClick={() => setMobileOpen(false)} aria-label="إغلاق القائمة" />}
      <div className={`sidebar-shell ${mobileOpen ? "sidebar-open" : ""}`}>{sidebar}</div>
      <div className="md:mr-[268px]">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button className="icon-button md:hidden" onClick={() => setMobileOpen(true)} aria-label="فتح القائمة"><Menu size={20} /></button>
            <div className="hidden sm:block"><p className="text-sm font-semibold">أهلاً، {user?.name.split(" ")[0]} 🌿</p><p className="mt-0.5 text-[11px] text-ink-muted dark:text-white/50">إليكِ لمحة عن وضعك المالي اليوم</p></div>
            <div className="sm:hidden"><Brand /></div>
          </div>
          <div className="flex items-center gap-2">
            <button className="icon-button" onClick={toggle} aria-label={dark ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <div className="relative">
              <button className="icon-button relative" onClick={() => setNotificationsOpen((open) => !open)} aria-label="الإشعارات">
                <Bell size={18} />{unread > 0 && <span className="notification-dot">{unread > 9 ? "9+" : unread}</span>}
              </button>
              {notificationsOpen && <div className="notification-panel">
                <div className="flex items-center justify-between border-b border-forest/10 p-4 dark:border-white/10">
                  <div><p className="font-semibold">الإشعارات</p><p className="text-[11px] text-ink-muted dark:text-white/50">{unread} غير مقروء</p></div>
                  <button className="text-xs font-semibold text-forest dark:text-[#ffd60a]" onClick={() => void markNotificationsRead()}>تحديد كمقروءة</button>
                </div>
                <div className="max-h-72 overflow-auto">
                  {notifications.length === 0 ? <p className="p-5 text-center text-sm text-ink-muted dark:text-white/50">لا توجد إشعارات جديدة.</p> : notifications.slice(0, 8).map((item) => (
                    <div key={item.id} className={`border-b border-forest/5 p-4 dark:border-white/5 ${!item.read ? "bg-forest/[.04] dark:bg-white/[.03]" : ""}`}>
                      <p className="text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-ink-muted dark:text-white/55">{item.message}</p>
                    </div>
                  ))}
                </div>
              </div>}
            </div>
            <div className="avatar hidden sm:flex">{user?.name.charAt(0)}</div>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 lg:px-10 lg:py-9"><Outlet /></main>
        <footer className="px-8 pb-7 text-center text-[10px] text-ink-muted/70 dark:text-white/35"><Home size={11} className="ml-1 inline" /> نماء — مساحة أهدأ لحياتك المالية</footer>
      </div>
    </div>
  );
}
