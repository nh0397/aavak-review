"use client";
import { useEffect, useState, type FormEvent } from "react";

export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [lang, setLangState] = useState<"gu" | "en">("gu");
  useEffect(() => { const v = localStorage.getItem("aavak-lang"); if (v === "en" || v === "gu") setLangState(v); }, []);
  function setLang(l: "gu" | "en") { setLangState(l); localStorage.setItem("aavak-lang", l); document.documentElement.lang = l; }
  const L = lang === "gu"
    ? { place: "અમદાવાદ · નમૂના કાર્યસ્થળ", title: "આવક", sub: "આવકના દાખલાની અરજી સમીક્ષા", heading: "અધિકારી પ્રવેશ", user: "વપરાશકર્તાનું નામ", pass: "પાસવર્ડ", go: "પ્રવેશ કરો →", going: "પ્રવેશ થઈ રહ્યો છે…", note: "આ ડેમોમાં તમામ અરજીઓ અને પુરાવા કાલ્પનિક છે. ડેમો પ્રવેશ: reviewer / aavak-demo-2026", lead: "ગુજરાતી-પ્રથમ કાર્યસ્થળ જ્યાં ક્ષેત્ર અધિકારી આવક પ્રમાણપત્રની અરજીઓ જુએ છે, દરેક તબક્કે AI સહાય મેળવે છે — અને અંતિમ નિર્ણય હંમેશા પોતે લે છે.", points: ["બાકી અરજીઓ પહેલા, તાત્કાલિક કેસ સ્પષ્ટ રીતે ચિહ્નિત", "ત્રણ તબક્કા: અરજી તપાસ → ચકાસણી → નિર્ણય", "AI પુરાવામાંથી ટાંકીને ડ્રાફ્ટ આપે છે, નિર્ણય ક્યારેય નહીં"] }
    : { place: "Ahmedabad · Sample workspace", title: "Aavak", sub: "Income certificate application review", heading: "Officer login", user: "Username", pass: "Password", go: "Log in →", going: "Logging in…", note: "All applications and evidence in this demo are fictional. Demo login: reviewer / aavak-demo-2026", lead: "A Gujarati-first workspace where a field officer reviews income-certificate applications, gets AI help at every stage — and always makes the final call.", points: ["Pending applications first, urgent cases clearly flagged", "Three stages: application review → verification → decision", "AI drafts by quoting the evidence; it never decides"] };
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
    <div className="login-wrap">
      <div className="login-hero">
        <p className="eyebrow">{L.place}</p>
        <div className="brand">{L.title}<span>{L.sub}</span></div>
        <p className="lead">{L.lead}</p>
        <ul className="login-points">
          {L.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
      </div>
      <div className="login-side">
      <main className="login">
      <span className="lang-toggle" role="group" aria-label="Language / ભાષા"><button type="button" className="secondary" aria-pressed={lang === "gu"} onClick={() => setLang("gu")}>ગુજરાતી</button><button type="button" className="secondary" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button></span>
      <h1>{L.heading}</h1>
      <p className="muted">{L.sub}</p>
      <section>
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
      </div>
    </div>
  );
}
