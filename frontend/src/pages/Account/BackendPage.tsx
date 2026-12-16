import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { API_BASE } from "../../lib/api";

type Profile = { username: string; email: string; fullName: string; address: string; postalCode: string; phone: string; isComplete: boolean };
const API = `${API_BASE}/api/auth`;
const token = () => decodeURIComponent(document.cookie.split("; ").find((c) => c.startsWith("csrftoken="))?.split("=")[1] ?? "");
const csrf = async () => { await axios.get(`${API}/csrf/`, { withCredentials: true }); return { "X-CSRFToken": token() }; };

export default function AccountBackendPage() {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [forgotStep, setForgotStep] = useState<"username" | "code" | "password">("username");
  const [resetUsername, setResetUsername] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [user, setUser] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetPassword, setResetPassword] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  useEffect(() => { axios.get(`${API}/me/`, { withCredentials: true }).then((r) => { if (r.data.authenticated) { setUser(r.data.user); setEditing(!r.data.user.isComplete); } }).catch(() => undefined); }, []);

  const accountSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(e.currentTarget);
    if (mode === "forgot") {
      try {
        const headers = await csrf();
        if (forgotStep === "username") {
          const enteredUsername = String(form.get("username") ?? "").trim();
          const result = await axios.post(`${API}/password-reset/request-code/`, { username: enteredUsername }, { headers, withCredentials: true });
          setResetUsername(enteredUsername); setForgotStep("code"); setMessage(result.data.detail);
        } else {
          const enteredCode = String(form.get("code") ?? "").trim();
          await axios.post(`${API}/password-reset/verify-code/`, { username: resetUsername, code: enteredCode }, { headers, withCredentials: true });
          setResetCode(enteredCode); setForgotStep("password"); setMessage("کد تأیید شد؛ رمز جدید را وارد کنید.");
        }
      } catch (error) {
        const detail = axios.isAxiosError(error) ? error.response?.data?.detail : "";
        setMessage(detail || "ارسال درخواست بازیابی انجام نشد.");
      } finally { setBusy(false); }
      return;
    }
    if (mode === "register" && form.get("password") !== form.get("confirmPassword")) { setMessage("رمز عبور و تکرار آن یکسان نیستند."); setBusy(false); return; }
    try {
      const headers = await csrf();
      const url = mode === "register" ? "register/" : "login/";
      const data = mode === "register"
        ? { username: form.get("username"), email: form.get("email"), password: form.get("password") }
        : { username: form.get("username"), password: form.get("password") };
      const result = await axios.post(`${API}/${url}`, data, { headers, withCredentials: true });
      setUser(result.data.user); setEditing(!result.data.user.isComplete); setMessage(mode === "register" ? "حساب ساخته شد؛ اطلاعات پروفایل را تکمیل کنید." : "وارد حساب شدید.");
    } catch (error) {
      const detail = axios.isAxiosError(error) ? error.response?.data?.detail : "";
      setMessage(Array.isArray(detail) ? detail.join(" ") : detail || "درخواست انجام نشد.");
    } finally { setBusy(false); }
  };

  const resetSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (resetPassword !== resetConfirm) { setMessage("رمز عبور و تکرار آن یکسان نیستند."); return; }
    setBusy(true);
    try {
      const headers = await csrf();
      const result = await axios.post(`${API}/password-reset/set-password/`, { username: resetUsername, code: resetCode, password: resetPassword }, { headers, withCredentials: true });
      setUser(result.data.user); setEditing(!result.data.user.isComplete); setMode("login"); setMessage("رمز تغییر کرد و وارد حساب شدید.");
    } catch (error) {
      const detail = axios.isAxiosError(error) ? error.response?.data?.detail : "";
      setMessage(Array.isArray(detail) ? detail.join(" ") : detail || "تغییر رمز انجام نشد.");
    } finally { setBusy(false); }
  };

  const profileSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true);
    const f = new FormData(e.currentTarget);
    const data = { fullName: f.get("fullName"), address: f.get("address"), postalCode: f.get("postalCode"), phone: f.get("phone") };
    try { const headers = await csrf(); const r = await axios.put(`${API}/profile/`, data, { headers, withCredentials: true }); setUser(r.data.user); setEditing(false); setMessage("اطلاعات پروفایل ذخیره شد."); }
    catch { setMessage("ذخیرهٔ اطلاعات انجام نشد."); } finally { setBusy(false); }
  };

  const signOut = async () => { try { const headers = await csrf(); await axios.post(`${API}/logout/`, {}, { headers, withCredentials: true }); setUser(null); setMessage("از حساب خارج شدید."); } catch { setMessage("خروج انجام نشد."); } };

  return <main dir="rtl" className="mx-auto min-h-[70vh] max-w-xl px-4 py-10">
    <Link to="/" className="text-sm font-semibold text-rose-900 hover:underline">بازگشت به خانه</Link>
    {mode === "forgot" && forgotStep === "password" ? <section className="mt-5 rounded-2xl border bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">تعیین رمز عبور جدید</h1>
      <form onSubmit={resetSubmit} className="mt-5 space-y-4">
        <label className="block text-sm">رمز عبور جدید<input required minLength={8} type="password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>
        <label className="block text-sm">تکرار رمز عبور<input required minLength={8} type="password" value={resetConfirm} onChange={(e) => setResetConfirm(e.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>
        <button disabled={busy} className="w-full rounded-lg bg-rose-900 p-3 font-semibold text-white">ثبت رمز جدید</button>
      </form>
    </section> : user ? <section className="mt-5 rounded-2xl border bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">سلام {user.fullName || user.username}</h1><p className="mt-2 text-sm text-stone-600">{user.email}</p>
      {!editing && user.isComplete && <div className="mt-6 space-y-2 rounded-lg bg-stone-50 p-4 text-sm">
        <p><strong>نام و نام خانوادگی:</strong> {user.fullName}</p>
        <p><strong>آدرس:</strong> {user.address}</p>
        <p><strong>کد پستی:</strong> {user.postalCode}</p>
        <p><strong>شمارهٔ همراه:</strong> {user.phone}</p>
        <button type="button" onClick={() => setEditing(true)} className="pt-2 font-semibold text-rose-900 underline">ویرایش اطلاعات</button>
      </div>}
      {editing && <><h2 className="mt-6 font-bold">{user.isComplete ? "ویرایش اطلاعات" : "تکمیل اطلاعات پروفایل"}</h2><form onSubmit={profileSubmit} className="mt-4 space-y-4">
        <label className="block text-sm">نام و نام خانوادگی<input required name="fullName" defaultValue={user.fullName} className="mt-1 w-full rounded-lg border p-3" /></label>
        <label className="block text-sm">آدرس<textarea required name="address" defaultValue={user.address} className="mt-1 w-full rounded-lg border p-3" /></label>
        <label className="block text-sm">کد پستی<input required name="postalCode" defaultValue={user.postalCode} className="mt-1 w-full rounded-lg border p-3" /></label>
        <label className="block text-sm">شمارهٔ تلفن همراه<input required name="phone" type="tel" defaultValue={user.phone} className="mt-1 w-full rounded-lg border p-3" /></label>
        <button disabled={busy} className="w-full rounded-lg bg-rose-900 p-3 font-semibold text-white">ذخیرهٔ اطلاعات</button>
        {user.isComplete && <button type="button" onClick={() => setEditing(false)} className="w-full rounded-lg border p-3">انصراف</button>}
      </form></>}
      <button onClick={() => void signOut()} className="mt-5 text-sm text-rose-900 underline">خروج از حساب</button>
    </section> : <section className="mt-5 rounded-2xl border bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">{mode === "forgot" ? "بازیابی رمز عبور" : "حساب کاربری"}</h1>{mode !== "forgot" && <div className="mt-5 flex rounded-lg bg-stone-100 p-1">
        <button type="button" onClick={() => setMode("login")} className={`flex-1 rounded py-2 ${mode === "login" ? "bg-white font-bold" : ""}`}>ورود</button>
        <button type="button" onClick={() => setMode("register")} className={`flex-1 rounded py-2 ${mode === "register" ? "bg-white font-bold" : ""}`}>ثبت‌نام</button></div>}
      <form onSubmit={accountSubmit} className="mt-5 space-y-4">
        {(mode === "login" || mode === "register" || (mode === "forgot" && forgotStep === "username")) && <label className="block text-sm">نام کاربری<input required name="username" className="mt-1 w-full rounded-lg border p-3" /></label>}
        {mode === "register" && <label className="block text-sm">ایمیل<input required name="email" type="email" className="mt-1 w-full rounded-lg border p-3" /></label>}
        {mode === "forgot" && forgotStep === "code" && <label className="block text-sm">کد ۴ رقمی ارسال‌شده به ایمیل حساب<input required name="code" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="one-time-code" className="mt-1 w-full rounded-lg border p-3 text-center tracking-[0.5em]" /></label>}
        {mode !== "forgot" && <label className="block text-sm">رمز عبور<input required name="password" type="password" minLength={8} className="mt-1 w-full rounded-lg border p-3" /></label>}
        {mode === "register" && <label className="block text-sm">تکرار رمز عبور<input required name="confirmPassword" type="password" minLength={8} className="mt-1 w-full rounded-lg border p-3" /></label>}
        <button disabled={busy} className="w-full rounded-lg bg-rose-900 p-3 font-semibold text-white">{busy ? "در حال ارسال..." : mode === "login" ? "ورود" : mode === "register" ? "ثبت‌نام" : forgotStep === "username" ? "ارسال کد" : "تأیید کد"}</button></form>
      {mode === "login" && <button type="button" onClick={() => setMode("forgot")} className="mt-4 text-sm text-rose-900 underline">فراموشی رمز عبور</button>}
      {mode === "forgot" && <button type="button" onClick={() => { setMode("login"); setForgotStep("username"); setMessage(""); }} className="mt-4 text-sm text-rose-900 underline">بازگشت به ورود</button>}
    </section>}
    {message && <p role="status" className="mt-4 text-sm">{message}</p>}
  </main>;
}
