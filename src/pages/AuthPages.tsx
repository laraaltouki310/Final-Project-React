import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, MoveRight, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api";
import { Brand } from "../components/Brand";
import { useAuth } from "../contexts/AuthContext";

function AuthShell({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return <div className="auth-page min-h-screen bg-cream text-ink dark:bg-[#10251f] dark:text-cream">
    <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8"><Brand /><Link to="/" className="button-text text-xs">العودة للرئيسية <MoveRight size={14} /></Link></header>
    <main className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-12 pt-5 sm:px-8 lg:grid-cols-[1fr_.85fr] lg:gap-16 lg:py-12">
      <section className="hidden min-h-[530px] flex-col justify-between rounded-[32px] bg-forest p-10 text-white lg:flex"><div><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ffd60a] text-forest"><Leaf size={24} /></span><p className="mt-12 text-xs tracking-[.18em] text-white/55">أهلاً بك في نماء</p><h2 className="mt-4 max-w-md text-4xl font-bold leading-[1.5]">خطواتك الصغيرة اليوم، تصنع طمأنينتك غداً.</h2><p className="mt-5 max-w-sm text-sm leading-7 text-white/65">مساحتك الشخصية لتتبعي مصاريفك وتقتربي من أهدافك المالية بهدوء.</p></div><div className="flex items-center gap-3 text-xs text-white/55"><ShieldCheck size={17} className="text-[#ffd60a]" /> بياناتك تبقى خاصة وآمنة</div></section>
      <section className="mx-auto w-full max-w-md"><p className="text-xs font-semibold tracking-widest text-forest/60 dark:text-[#ffd60a]/70">مساحتك المالية تبدأ هنا</p><h1 className="mt-3 text-3xl font-bold">{title}</h1><p className="mt-2 text-sm text-ink-muted dark:text-white/55">{subtitle}</p>{children}<div className="mt-8 flex items-center justify-center gap-2 text-[10px] text-ink-muted dark:text-white/40"><LockKeyhole size={12} /> معلوماتك محمية ولا نشاركها مع أحد</div></section>
    </main>
  </div>;
}

function usePasswordVisibility() {
  const [visible, setVisible] = useState(false);
  return { visible, toggle: () => setVisible((value) => !value) };
}

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const visibility = usePasswordVisibility();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/app";
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    try { await signIn(email.trim(), password); navigate(from, { replace: true }); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "تعذر تسجيل الدخول."); }
    finally { setBusy(false); }
  }
  return <AuthShell title="أهلاً بعودتك" subtitle="سجّلي الدخول لمتابعة خطتك المالية.">
    <form className="mt-7 space-y-4" onSubmit={(event) => void submit(event)}>
      <label className="field-label">البريد الإلكتروني<div className="field-with-icon"><Mail size={17} /><input className="field-input" type="email" placeholder="name@example.com" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div></label>
      <label className="field-label">كلمة المرور<div className="field-with-icon"><LockKeyhole size={17} /><input className="field-input" type={visibility.visible ? "text" : "password"} placeholder="••••••••" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" onClick={visibility.toggle} aria-label="إظهار كلمة المرور">{visibility.visible ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
      <div className="text-left"><Link to="/forgot-password" className="text-xs font-semibold text-forest dark:text-[#ffd60a]">نسيتِ كلمة المرور؟</Link></div>
      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      <button className="button-primary w-full !py-3.5" disabled={busy}>{busy ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"} <ArrowRight size={16} /></button>
    </form>
    <p className="mt-6 text-center text-sm text-ink-muted dark:text-white/55">
      {api.isLocalMode
        ? "أول مرة هنا؟ اكتبي بريدك وكلمة مرورك، وسنجهّز مساحتك تلقائياً."
        : <>ليس لديك حساب؟ <Link to="/register" className="font-bold text-forest dark:text-[#ffd60a]">أنشئي حساباً</Link></>}
    </p>
  </AuthShell>;
}

export function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const visibility = usePasswordVisibility();
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) { setError("اختاري كلمة مرور من ٨ أحرف على الأقل."); return; }
    setBusy(true); setError("");
    try { await signUp(name.trim(), email.trim(), password); navigate("/app", { replace: true }); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "تعذر إنشاء الحساب."); }
    finally { setBusy(false); }
  }
  return <AuthShell title="ابدئي رحلتك مع نماء" subtitle="حسابك الشخصي، وخطوات مالية أكثر وعياً.">
    <form className="mt-7 space-y-4" onSubmit={(event) => void submit(event)}>
      <label className="field-label">الاسم الكامل<input className="field-input" placeholder="كيف نُناديك؟" autoComplete="name" required minLength={2} value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label className="field-label">البريد الإلكتروني<div className="field-with-icon"><Mail size={17} /><input className="field-input" type="email" placeholder="name@example.com" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div></label>
      <label className="field-label">كلمة المرور<div className="field-with-icon"><LockKeyhole size={17} /><input className="field-input" type={visibility.visible ? "text" : "password"} placeholder="٨ أحرف على الأقل" autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" onClick={visibility.toggle} aria-label="إظهار كلمة المرور">{visibility.visible ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      <button className="button-primary w-full !py-3.5" disabled={busy}>{busy ? "جارٍ إنشاء الحساب..." : "إنشاء حساب" } <ArrowRight size={16} /></button>
      <p className="text-center text-[10px] leading-5 text-ink-muted dark:text-white/45">بإنشاء حساب، أنتِ توافقين على استخدام نماء لإدارة ميزانيتك الشخصية.</p>
    </form>
    <p className="mt-5 text-center text-sm text-ink-muted dark:text-white/55">لديك حساب؟ <Link to="/login" className="font-bold text-forest dark:text-[#ffd60a]">سجّلي الدخول</Link></p>
  </AuthShell>;
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { await api.forgotPassword(email.trim()); setSuccess(true); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "تعذر إرسال رابط الاستعادة."); }
    finally { setBusy(false); }
  }
  return <AuthShell title="استعادة كلمة المرور" subtitle="أدخلي بريدك الإلكتروني لنساعدك في استعادة الوصول.">
    {success ? <div className="mt-7 rounded-2xl border border-forest/10 bg-white/60 p-5 text-sm leading-7 dark:border-white/10 dark:bg-white/[.04]"><p className="font-bold text-forest dark:text-[#ffd60a]">تم استلام طلبك</p><p className="mt-2 text-ink-muted dark:text-white/55">إذا كان البريد مسجلاً، ستصلك تعليمات الاستعادة قريباً. في النسخة التجريبية، يلزم ربط خادم بريد لإرسال الرابط فعلياً.</p></div> : <form className="mt-7 space-y-4" onSubmit={(event) => void submit(event)}>
      <label className="field-label">البريد الإلكتروني<div className="field-with-icon"><Mail size={17} /><input className="field-input" type="email" required placeholder="name@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /></div></label>
      {error && <p className="text-xs text-red-600">{error}</p>}<button className="button-primary w-full !py-3.5" disabled={busy}>{busy ? "جارٍ الإرسال..." : "إرسال تعليمات الاستعادة"} <ArrowRight size={16} /></button>
    </form>}
    <Link to="/login" className="button-text mx-auto mt-5 flex w-fit">العودة لتسجيل الدخول <ArrowRight size={14} /></Link>
  </AuthShell>;
}
