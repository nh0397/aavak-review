"use client";
import { useState, type FormEvent } from "react";

export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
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
      <p className="eyebrow">અમદાવાદ · નમૂના કાર્યસ્થળ</p>
      <h1>આવક</h1>
      <p>આવકના દાખલાની અરજી સમીક્ષા</p>
      <section>
        <h2>અધિકારી પ્રવેશ</h2>
        <form onSubmit={submit}>
          <label htmlFor="username">વપરાશકર્તાનું નામ</label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            required
          />
          <label htmlFor="password">પાસવર્ડ</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          <button disabled={busy}>
            {busy ? "પ્રવેશ થઈ રહ્યો છે…" : "પ્રવેશ કરો →"}
          </button>
          <p role="alert">{error}</p>
        </form>
      </section>
      <p className="muted">આ ડેમોમાં તમામ અરજીઓ અને પુરાવા કાલ્પનિક છે.</p>
    </main>
  );
}
