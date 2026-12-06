"use client";

import { captureSiteEvent } from "@/lib/site-analytics";
import { Field } from "@topostitch/design-system";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { audiences } from "@/lib/contact-options";
import { reveal } from "@/components/motion/reveal-props";
import styles from "@/app/marketing-layout.module.css";

export default function ContactForm({ initialCategory }: { initialCategory: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const successHeading = useRef<HTMLHeadingElement>(null);
  const sending = useRef(false);
  const previous = useRef<{ values: string; id: string } | null>(null);

  useEffect(() => {
    if (status === "success") successHeading.current?.focus();
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const serialized = JSON.stringify(values);
    sending.current = true;
    setStatus("sending");
    setError("");
    try {
      if (previous.current?.values !== serialized) {
        previous.current = { values: serialized, id: crypto.randomUUID() };
      }
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, inquiryId: previous.current.id }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.success === true) {
        setStatus("success");
        captureSiteEvent("project_inquiry_submitted");
      } else {
        setError(result?.error || "We couldn’t send your message. Try again or email us directly.");
        setStatus("error");
      }
    } catch {
      setError("We couldn’t confirm your message was sent. Try again or email us directly.");
      setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  if (status === "success") {
    return (
      <div className={`${styles.card} ${styles.requestSuccess}`}>
        <h2 ref={successHeading} tabIndex={-1}>Thanks for reaching out</h2>
        <p>Your inquiry was sent. We’ll reply to the email address you provided.</p>
      </div>
    );
  }

  return (
    <form className={`${styles.form} ${styles.requestForm} ${styles.contactControls}`} onSubmit={submit} method="post" aria-label="Project inquiry">
      <p {...reveal("copy", 80)}>All fields are required unless marked optional.</p>
      <div {...reveal("card", 115)} className={`${styles.requestContact} ${styles.contactFieldRow}`}>
        <Field className={styles.contactInput} id="contact-name" label="Name" name="name" type="text" autoComplete="name" maxLength={120} required />
        <Field className={styles.contactInput} id="contact-email" label="Email" name="email" type="email" autoComplete="email" maxLength={254} required />
      </div>
      <label {...reveal("card", 145)}>Inquiry category
        <select name="category" defaultValue={initialCategory} required>
          <option value="">Choose a category</option>
          {audiences.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          <option value="other">Other inquiry</option>
        </select>
      </label>
      <div {...reveal("card", 175)} className={`${styles.requestContact} ${styles.contactFieldRow}`}>
        <Field className={styles.contactInput} id="contact-company" label="Company (optional)" name="company" type="text" autoComplete="organization" maxLength={200} />
        <Field className={styles.contactInput} id="contact-website" label="Website (optional)" name="website" type="url" autoComplete="url" maxLength={1000} placeholder="https://example.com" />
      </div>
      <label {...reveal("card", 205)}>Project description<textarea name="description" maxLength={5000} rows={6} required /></label>
      <div hidden><label>Leave this field blank<input name="companyFax" tabIndex={-1} autoComplete="off" /></label></div>
      {status === "error" && <p role="alert">{error}</p>}
      <div {...reveal("action", 235)} className={styles.requestActions}>
        <button className={styles.button} disabled={status === "sending"} type="submit">
          {status === "sending" ? "Sending…" : "Send inquiry"}
        </button>
        <Link href="/privacy">Privacy notice</Link>
      </div>
      <span className="sr-only" role="status">{status === "sending" ? "Sending your inquiry." : ""}</span>
    </form>
  );
}
