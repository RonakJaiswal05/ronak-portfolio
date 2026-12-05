/**
 * Classic vs 3D view.
 *
 * The first decision happens before React loads, in an inline script
 * (`MODE_SCRIPT`), so there's no flash of the wrong view. It picks classic
 * for crawlers, reduced-motion users and low-power devices, and honours a
 * saved choice or a `?view=classic|3d` URL parameter.
 *
 * Software WebGL (no GPU) can only be detected once a context exists, so the
 * 3D app checks for it itself and calls `fallBackToClassic` (see OrbitApp).
 */
import { type ViewMode, useOrbit } from "./store";

export const MODE_SCRIPT = `(function(){try{
var d=document.documentElement,n=navigator;
var q=new URLSearchParams(location.search).get('view');
var saved=null;try{saved=localStorage.getItem('orbit:view')}catch(e){}
var bot=/bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|embedly/i.test(n.userAgent)||n.webdriver;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var mem=n.deviceMemory||8,cores=n.hardwareConcurrency||8,save=n.connection&&n.connection.saveData;
var low=mem<=2||cores<=2||save||typeof WebGL2RenderingContext==='undefined';
var mode='3d',reason='';
if(q==='classic'||q==='3d')mode=q;
else if(bot)mode='classic';
else if(saved==='classic'||saved==='3d')mode=saved;
else if(reduce){mode='classic';reason='reduced-motion'}
else if(low){mode='classic';reason='low-power'}
d.dataset.mode=mode;if(reason)d.dataset.reason=reason;
}catch(e){document.documentElement.dataset.mode='classic'}})();`;

export function readInitialMode(): { mode: ViewMode; reason: string | null } {
  const d = document.documentElement;
  return { mode: d.dataset.mode === "3d" ? "3d" : "classic", reason: d.dataset.reason ?? null };
}

export function switchMode(mode: ViewMode) {
  document.documentElement.dataset.mode = mode;
  delete document.documentElement.dataset.reason;
  try {
    localStorage.setItem("orbit:view", mode);
  } catch {
    /* ignore */
  }
  useOrbit.getState().setMode(mode);
  if (mode === "classic") {
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => document.getElementById("classic-title")?.focus({ preventScroll: true }));
  }
}

/** True when the visitor explicitly asked for a view (URL or a saved choice). */
function explicitChoice() {
  if (new URLSearchParams(location.search).get("view")) return true;
  try {
    return localStorage.getItem("orbit:view") !== null;
  } catch {
    return false;
  }
}

/**
 * Automatic downgrade to the classic view (e.g. a software WebGL renderer),
 * unless the visitor chose a view themselves. Not persisted, so a better
 * device next time still gets the 3D experience.
 */
export function fallBackToClassic(reason: string) {
  if (explicitChoice()) return;
  const d = document.documentElement;
  d.dataset.mode = "classic";
  d.dataset.reason = reason;
  useOrbit.getState().setMode("classic", reason);
}
