// Bounded, local-only diagnostics survive an unexpected page reload.
const key = "jyuku:diagnostics";
let events = [];
try {
  events = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(events)) events = [];
} catch {}
const session = Date.now().toString(36);
let timer;
export function logEvent(event, detail = {}) {
  events.push({ at: new Date().toISOString(), session, event, ...detail });
  events = events.slice(-750);
  if (["live-position", "cpu-start", "cpu-result", "worker-restart", "worker-start",
       "resume-live", "error", "rejection", "test-end"].includes(event))
    return flushDiagnostics();
  if (!timer) timer = setTimeout(flushDiagnostics, 750);
}
export function flushDiagnostics() {
  clearTimeout(timer);
  timer = null;
  try {
    localStorage.setItem(key, JSON.stringify(events));
  } catch {}
}
export function diagnosticText() {
  return JSON.stringify(
    { app: "v0.11.2", userAgent: navigator.userAgent, events },
    null,
    2,
  );
}
