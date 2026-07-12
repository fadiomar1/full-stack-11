"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowLeft, BarChart3, BriefcaseBusiness, Check, Clock3, LogOut, Menu, Plus, Search, Sparkles, Target, Users, X } from "lucide-react";

type Application = { id: string; company: string; position: string; status: string; location: string; applied_at: string; match_score: number | null };
type User = { id: string; name: string; email: string; role: "USER" | "ADMIN" };
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const statusLabel: Record<string, string> = { SAVED: "محفوظة", APPLIED: "تم التقديم", INTERVIEW: "مقابلة", OFFER: "عرض", REJECTED: "مرفوضة" };

function apiFetch(path: string, options: RequestInit = {}) {
  const token = typeof window === "undefined" ? "" : localStorage.getItem("accessToken");
  return fetch(`${API}${path}`, { ...options, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState("");

  async function loadDashboard() {
    const token = localStorage.getItem("accessToken");
    if (!token) { setLoading(false); return; }
    const [me, applications] = await Promise.all([apiFetch("/auth/me"), apiFetch("/applications")]);
    if (!me.ok) { localStorage.removeItem("accessToken"); setLoading(false); return; }
    setUser(await me.json()); setApps((await applications.json()).data); setLoading(false);
  }
  useEffect(() => { loadDashboard(); }, []);

  const stats = useMemo(() => ({ total: apps.length, interviews: apps.filter(a => a.status === "INTERVIEW").length, offers: apps.filter(a => a.status === "OFFER").length, rate: apps.length ? Math.round((apps.filter(a => ["INTERVIEW", "OFFER"].includes(a.status)).length / apps.length) * 100) : 0 }), [apps]);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    const form = new FormData(e.currentTarget);
    const response = await apiFetch("/auth/login", { method: "POST", body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
    const data = await response.json();
    if (!response.ok) return setError(data.message || "تعذر تسجيل الدخول");
    localStorage.setItem("accessToken", data.accessToken); setAuthOpen(false); setLoading(true); await loadDashboard();
  }

  async function addApplication(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const response = await apiFetch("/applications", { method: "POST", body: JSON.stringify(Object.fromEntries(form)) });
    if (response.ok) { setAddOpen(false); await loadDashboard(); }
  }

  async function analyze() {
    const description = prompt("ألصق الوصف الوظيفي لتحليل مدى التوافق:");
    if (!description) return;
    setAnalysis("جاري تحليل الفرصة...");
    const response = await apiFetch("/ai/analyze-job", { method: "POST", body: JSON.stringify({ description }) });
    const data = await response.json(); setAnalysis(response.ok ? `${data.summary}\nنسبة التوافق: ${data.matchScore}%` : data.message);
  }

  if (loading) return <main className="center-screen"><div className="loader" /><span>نجهّز لوحة قيادتك...</span></main>;
  if (!user) return <Landing onLogin={() => setAuthOpen(true)} authOpen={authOpen} close={() => setAuthOpen(false)} login={login} error={error} />;

  return <main className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span><Target size={22} /></span> CareerPilot <b>AI</b></div>
      <nav><a className="active"><BarChart3 />لوحة التحكم</a><a><BriefcaseBusiness />طلباتي</a><a onClick={analyze}><Sparkles />محلل الوظائف</a>{user.role === "ADMIN" && <a><Users />إدارة المستخدمين</a>}</nav>
      <div className="profile"><div className="avatar">{user.name.slice(0, 1)}</div><div><strong>{user.name}</strong><small>{user.role === "ADMIN" ? "مدير النظام" : "باحث عن عمل"}</small></div><button aria-label="تسجيل الخروج" onClick={() => { localStorage.clear(); location.reload(); }}><LogOut size={18} /></button></div>
    </aside>
    <section className="content">
      <header><button className="mobile-menu"><Menu /></button><div><p>الأحد، 12 يوليو</p><h1>أهلًا {user.name.split(" ")[0]}، جاهز للخطوة التالية؟</h1></div><button className="primary" onClick={() => setAddOpen(true)}><Plus size={18} /> إضافة طلب</button></header>
      {analysis && <div className="ai-result"><Sparkles /><p>{analysis}</p><button onClick={() => setAnalysis("")}><X /></button></div>}
      <div className="stats">
        <Stat label="إجمالي الطلبات" value={stats.total} icon={<BriefcaseBusiness />} accent="violet" />
        <Stat label="المقابلات" value={stats.interviews} icon={<Clock3 />} accent="blue" />
        <Stat label="العروض" value={stats.offers} icon={<Check />} accent="green" />
        <Stat label="معدل الاستجابة" value={`${stats.rate}%`} icon={<BarChart3 />} accent="orange" />
      </div>
      <section className="panel">
        <div className="panel-head"><div><h2>أحدث طلبات التوظيف</h2><p>تابع تقدمك وحافظ على زخم البحث</p></div><div className="search"><Search size={17} /><input placeholder="بحث..." /></div></div>
        <div className="table-wrap"><table><thead><tr><th>الشركة والوظيفة</th><th>الموقع</th><th>الحالة</th><th>التوافق</th><th>تاريخ التقديم</th></tr></thead><tbody>
          {apps.length ? apps.map(app => <tr key={app.id}><td><div className="company"><span>{app.company.slice(0, 1)}</span><div><strong>{app.position}</strong><small>{app.company}</small></div></div></td><td>{app.location || "عن بُعد"}</td><td><span className={`badge ${app.status.toLowerCase()}`}>{statusLabel[app.status]}</span></td><td><div className="score"><i style={{ width: `${app.match_score || 0}%` }} />{app.match_score ? `${app.match_score}%` : "—"}</div></td><td>{new Date(app.applied_at).toLocaleDateString("ar-EG")}</td></tr>) : <tr><td colSpan={5}><div className="empty"><BriefcaseBusiness /><h3>ابدأ رحلة البحث بثقة</h3><p>أضف أول طلب توظيف لتظهر إحصاءاتك هنا.</p><button onClick={() => setAddOpen(true)}>إضافة أول طلب</button></div></td></tr>}
        </tbody></table></div>
      </section>
    </section>
    {addOpen && <Modal title="إضافة طلب توظيف" close={() => setAddOpen(false)}><form onSubmit={addApplication} className="form"><label>الشركة<input name="company" required /></label><label>المسمى الوظيفي<input name="position" required /></label><label>الموقع<input name="location" placeholder="عن بُعد" /></label><label>الحالة<select name="status"><option value="APPLIED">تم التقديم</option><option value="SAVED">محفوظة</option><option value="INTERVIEW">مقابلة</option></select></label><button className="primary">حفظ الطلب</button></form></Modal>}
  </main>;
}

function Landing({ onLogin, authOpen, close, login, error }: { onLogin: () => void; authOpen: boolean; close: () => void; login: (e: FormEvent<HTMLFormElement>) => void; error: string }) {
  return <main className="landing"><nav className="landing-nav"><div className="brand"><span><Target size={22} /></span> CareerPilot <b>AI</b></div><button onClick={onLogin}>تسجيل الدخول</button></nav><section className="hero"><div className="eyebrow"><Sparkles size={16} /> بحث أذكى. فرص أفضل.</div><h1>حوّل رحلة البحث عن عمل<br />إلى <em>خطة نجاح واضحة</em></h1><p>نظّم طلباتك، استعد لمقابلاتك، واستخدم الذكاء الاصطناعي لاكتشاف الفرص الأنسب لك — كل شيء في مكان واحد.</p><div className="hero-actions"><button className="primary" onClick={onLogin}>ابدأ مجانًا <ArrowLeft size={18} /></button><span>بدون بطاقة ائتمان</span></div><div className="trust"><div><strong>+2,400</strong><small>باحث عن عمل</small></div><div><strong>84%</strong><small>تحسن في المتابعة</small></div><div><strong>+620</strong><small>عرض وظيفي</small></div></div></section><div className="orb one" /><div className="orb two" />
    {authOpen && <Modal title="مرحبًا بعودتك" close={close}><form onSubmit={login} className="form"><p className="demo-note">حساب تجريبي: demo@careerpilot.dev / Demo123!</p>{error && <div className="error">{error}</div>}<label>البريد الإلكتروني<input name="email" type="email" defaultValue="demo@careerpilot.dev" required /></label><label>كلمة المرور<input name="password" type="password" defaultValue="Demo123!" required /></label><button className="primary">دخول إلى المنصة</button></form></Modal>}
  </main>;
}
function Stat({ label, value, icon, accent }: { label: string; value: string | number; icon: React.ReactNode; accent: string }) { return <div className="stat"><div className={`stat-icon ${accent}`}>{icon}</div><div><small>{label}</small><strong>{value}</strong></div></div>; }
function Modal({ title, close, children }: { title: string; close: () => void; children: React.ReactNode }) { return <div className="overlay" onMouseDown={e => e.currentTarget === e.target && close()}><div className="modal"><div className="modal-head"><h2>{title}</h2><button onClick={close}><X /></button></div>{children}</div></div>; }
