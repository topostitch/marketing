"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { audiences } from "@/lib/contact-options";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

function contactHref() {
  const id = window.location.hash.slice(1);
  return audiences.some((audience) => audience.id === id)
    ? `/contact?category=${id}`
    : "/contact";
}

function defaultHref() {
  return "/contact";
}

export default function ServicesContactLink({ className }: { className: string }) {
  const href = useSyncExternalStore(subscribe, contactHref, defaultHref);
  return <Link className={className} href={href}>Discuss your project</Link>;
}
