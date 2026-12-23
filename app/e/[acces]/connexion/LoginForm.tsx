"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

const fieldClass =
  "mt-2 block w-full rounded-xl border border-bone/20 bg-ink-2 px-4 py-3.5 text-base text-bone transition-colors focus:border-ember focus:outline-none";
const buttonClass =
  "w-full rounded-full bg-ember px-6 py-3.5 font-semibold text-ink transition-colors duration-300 hover:bg-bone disabled:opacity-60";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { step: "password" });
  const isCode = state.step === "code";

  return (
    <>
      <h1 className="mt-10 text-4xl font-bold tracking-[-0.04em]">
        {isCode ? (state.enroll ? "Protégez votre compte" : "Votre code") : "Connexion"}
      </h1>

      {isCode && !state.enroll && (
        <p className="mt-3 text-smoke">Ouvrez votre application d&apos;authentification et saisissez le code affiché.</p>
      )}

      {isCode && state.enroll && (
        <div className="mt-3 text-smoke">
          <p>
            Scannez ce QR code avec Google Authenticator, Microsoft Authenticator ou une application équivalente, puis
            saisissez le code affiché.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- image générée, déjà en mémoire */}
          <img src={state.enroll.qr} alt="QR code à scanner" className="mt-6 h-52 w-52 rounded-xl bg-white p-3" />
          <p className="mt-4 text-sm">
            Clé à saisir à la main si besoin. Gardez-en une copie en lieu sûr, elle ne sera plus affichée&nbsp;:
          </p>
          <code className="mt-1 block break-all font-mono text-sm text-bone">{state.enroll.secret}</code>
        </div>
      )}

      <form action={action} key={state.step} className="mt-8 space-y-5">
        {isCode ? (
          <label className="block text-sm font-medium">
            Code à 6 chiffres
            <input
              name="code"
              required
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]{6,7}"
              maxLength={7}
              title="6 chiffres"
              className={`${fieldClass} font-mono text-2xl tracking-[0.3em]`}
            />
          </label>
        ) : (
          <>
            <label className="block text-sm font-medium">
              Email
              <input name="email" type="email" required autoComplete="username" maxLength={200} className={fieldClass} />
            </label>
            <label className="block text-sm font-medium">
              Mot de passe
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                maxLength={200}
                className={fieldClass}
              />
            </label>
          </>
        )}

        {state.error && (
          <p role="alert" className="font-medium text-ember-soft">
            {state.error}
          </p>
        )}

        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? "Vérification…" : isCode ? "Valider" : "Continuer"}
        </button>
      </form>
    </>
  );
}
