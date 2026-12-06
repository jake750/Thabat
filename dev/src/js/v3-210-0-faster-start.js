/* ============ v3.210.0 his question 2026-12-06: «can the app open faster?» ============ */
/* The look passes (lkPass, l15Pass, ux8Space, apmRetime) rewrite the app's own style rules. Measured: every write to a rule,
   even one that leaves the value as it was, makes the browser rebuild all ~8,000 rules on the next style read (~50 ms on a PC,
   ~200 ms on a phone), and each pass walked all the sheets again for itself. Now the rule lists are read once per sheet and kept,
   and a rule is written only when its value really changes; the same values end up in the same rules as before.
   These are declared with «function» so the earlier parts can call them (their state is made on first use). */
function cssSheetRules(sh){const C=cssSheetRules.m||(cssSheetRules.m=new WeakMap());const n=sh.cssRules.length;let o=C.get(sh);
  if(!o||o.n!==n){const out=[];const walk=l=>{for(const r of l){if(r.cssRules&&!r.selectorText)walk(r.cssRules);else if(r.style&&r.selectorText)out.push(r)}};walk(sh.cssRules);o={n,rules:out};C.set(sh,o)}
  return o.rules}
function cssStyleRules(){const out=[];for(const sh of document.styleSheets){try{if(sh.href)continue;const l=cssSheetRules(sh);for(let i=0;i<l.length;i++)out.push(l[i])}catch(e){}}return out}
function cssPut(st,p,v,pr){pr=pr||'';if(st.getPropertyValue(p)===String(v)&&st.getPropertyPriority(p)===pr)return;st.setProperty(p,v,pr)}
function cssDrop(st,p){if(st.getPropertyValue(p)===''&&st.cssText.indexOf(p)<0)return;st.removeProperty(p)}
/* All the passes together at the start of every applyTheme, before any of its later steps reads the page, so the rules are
   rebuilt once. Their own calls further on find nothing left to change. apmRetime's first run (it waited for the first idle
   moment, then cost a second rebuild just before the start-up screen closed) is part of the start-up's batch. */
function cssBatch(){if(!cssBatch.on)return;try{lkPass()}catch(e){console.error(e)}try{l15Pass()}catch(e){console.error(e)}try{ux8Space()}catch(e){console.error(e)}
  try{if(APM.sm)apmRetime()}catch(e){console.error(e)}}
cssBatch.on=true;   /* every pass's own state exists from here (the hook itself is in v3-66) */
