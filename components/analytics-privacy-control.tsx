"use client";

import { useState, useSyncExternalStore } from "react";
import { isAnalyticsOptedOut, setAnalyticsOptOut } from "@/lib/analytics-privacy";
import { clearSiteAttribution } from "@/lib/site-attribution";
import styles from "../app/marketing-layout.module.css";

const preferenceChanged = "topostitch-analytics-preference";
function subscribe(onChange: () => void) {
  window.addEventListener(preferenceChanged, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(preferenceChanged, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function AnalyticsPrivacyControl() {
  const optedOut = useSyncExternalStore(subscribe, isAnalyticsOptedOut, () => false);
  const [couldNotSave, setCouldNotSave] = useState(false);

  function toggle() {
    setCouldNotSave(!setAnalyticsOptOut(!optedOut));
    clearSiteAttribution();
    window.dispatchEvent(new Event(preferenceChanged));
  }

  return (
    <div>
      <button className={`${styles.button} ${styles.buttonSecondary}`} type="button" onClick={toggle}>
        {optedOut ? "Remove analytics opt-out" : "Opt out of analytics on this browser"}
      </button>
      <p role="status">{couldNotSave
        ? "This browser blocked storage. Your choice applies on this page only."
        : optedOut ? "Analytics are off in this browser. Repeat on any other browser or device you use." : "This setting applies to this browser. It won’t remove earlier visits."}</p>
    </div>
  );
}
