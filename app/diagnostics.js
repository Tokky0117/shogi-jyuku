// Bounded, local-only diagnostics survive an unexpected page reload.
const key = "jyuku:diagnostics";
let events = [];
try {
  events = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(events)) events = [];
} catch {}
let timer;
export function logEvent(event, detail = {}) {
  events.push({ at: new Date().toISOString(), event, ...detail });
  events = events.slice(-250);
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
    { app: "v0.11.1", userAgent: navigator.userAgent, events },
    null,
    2,
  );
}
