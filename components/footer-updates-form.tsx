"use client";

import { captureSiteEvent } from "@/lib/site-analytics";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import styles from "@/app/marketing-layout.module.css";

export default function FooterUpdatesForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "saving") return;
    const fields = new FormData(event.currentTarget);
    setState("saving");
    try {
      const response = await fetch("/api/updates-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent: true, companyFax: fields.get("companyFax") ?? "" }),
        signal: AbortSignal.timeout(16000),
      });
      const result = await response.json();
      if (!response.ok || result.saved !== true) {
        throw new Error(typeof result.error === "string" ? result.error : "");
      }
      setEmail("");
      setState("saved");
      captureSiteEvent("updates_signup_submitted");
    } catch (cause) {
      const known = cause instanceof Error && [
        "Please wait a minute before trying again.",
        "Enter a valid email address to request updates.",
      ].includes(cause.message);
      setError(known ? (cause as Error).message : "We couldn’t save your request. Please try again.");
      setState("error");
    }
  }

  return (
    <form aria-labelledby="footer-updates-heading" aria-describedby="footer-updates-consent" className={`${styles.form} ${styles.footerForm}`} method="post" onSubmit={submit}>
      <label htmlFor="footer-updates-email">Email address</label>
      <div className={styles.signupFields}>
        <input id="footer-updates-email" name="email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(event) => { setEmail(event.target.value); if (state !== "saving") setState("idle"); }} required readOnly={state === "saving"} />
        <button type="submit" className={`${styles.button} ${styles.buttonSecondary}`} disabled={state === "saving"}>{state === "saving" ? "Signing up…" : "Sign up"}</button>
      </div>
      <input type="text" name="companyFax" hidden tabIndex={-1} autoComplete="off" />
      <p id="footer-updates-consent">By signing up, you agree to receive TopoStitch email updates. Unsubscribe anytime. <Link href="/privacy">Privacy notice</Link></p>
      <div className={styles.signupFeedback}>
        {state === "error" && <p role="alert">{error}</p>}
        <p role="status">{state === "saved" ? "Thanks for requesting TopoStitch updates." : ""}</p>
      </div>
      <noscript><p>Enable JavaScript to sign up, or email <a href="mailto:info@topostitch.dev">info@topostitch.dev</a>.</p></noscript>
    </form>
  );
}
