const OPT_OUT_KEY = "topostitch.analytics.opt-out";
let pageFallback: boolean | undefined;

export function isAnalyticsOptedOut() {
  if (pageFallback !== undefined) return pageFallback;
  try {
    return window.localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

export function setAnalyticsOptOut(optOut: boolean) {
  try {
    if (optOut) window.localStorage.setItem(OPT_OUT_KEY, "1");
    else window.localStorage.removeItem(OPT_OUT_KEY);
    pageFallback = undefined;
    return true;
  } catch {
    pageFallback = optOut;
    return false;
  }
}

export function analyticsPrivacyRequested() {
  return isAnalyticsOptedOut() || navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}
