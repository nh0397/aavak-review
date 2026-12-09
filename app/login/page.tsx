"use client";
import { useEffect, useState, type FormEvent } from "react";

export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [lang, setLangState] = useState<"gu" | "en">("gu");
  useEffect(() => { const v = localStorage.getItem("aavak-lang"); if (v === "en" || v === "gu") setLangState(v); }, []);
  function setLang(l: "gu" | "en") { setLangState(l); localStorage.setItem("aavak-lang", l); document.documentElement.lang = l; }
  const L = lang === "gu"
    ? { place: "અમદાવાદ · નમૂના કાર્યસ્થળ", title: "આવક", sub: "આવકના દાખલાની અરજી સમીક્ષા", heading: "અધિકારી પ્રવેશ", user: "વપરાશકર્તાનું નામ", pass: "પાસવર્ડ", go: "પ્રવેશ કરો →", going: "પ્રવેશ થઈ રહ્યો છે…", note: "આ ડેમોમાં તમામ અરજીઓ અને પુરાવા કાલ્પનિક છે. સ્થાનિક ડેમો: reviewer / aavak-demo-2026" }
    : { place: "Ahmedabad · Sample workspace", title: "Aavak", sub: "Income certificate application review", heading: "Officer login", user: "Username", pass: "Password", go: "Log in →", going: "Logging in…", note: "All applications and evidence in this demo are fictional. Local demo: reviewer / aavak-demo-2026" };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      if (response.ok) window.location.assign("/");
      else
        setError(
          response.status === 429
            ? "પાંચ મિનિટ પછી ફરી પ્રયાસ કરો."
            : "વપરાશકર્તાનું નામ અથવા પાસવર્ડ તપાસો.",
        );
    } catch {
      setError("જોડાણ ઉપલબ્ધ નથી. ફરી પ્રયાસ કરો.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login">
      <p className="eyebrow">{L.place}</p>
      <span role="group" aria-label="Language / ભાષા"><button type="button" aria-pressed={lang === "gu"} onClick={() => setLang("gu")}>ગુજરાતી</button>{" "}<button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button></span>
      <h1>{L.title}</h1>
      <p>{L.sub}</p>
      <section>
        <h2>{L.heading}</h2>
        <form onSubmit={submit}>
          <label htmlFor="username">{L.user}</label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            required
          />
          <label htmlFor="password">{L.pass}</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          <button disabled={busy}>
            {busy ? L.going : L.go}
          </button>
          <p role="alert">{error}</p>
        </form>
      </section>
      <p className="muted">{L.note}</p>
    </main>
  );
}
