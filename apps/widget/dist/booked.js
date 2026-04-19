(function(c){typeof define=="function"&&define.amd?define(c):c()})((function(){"use strict";(function(){const a=document.currentScript;if(!a)return;const u=a.dataset.apiKey;if(!u)return;const h=new URL(a.src,window.location.href),g=a.dataset.apiBase||`${h.origin}/api/interview`,w=document.getElementById("churn-autopsy-widget")||c(),n=document.createElement("div");n.className="ca-root",w.appendChild(n),b();let l=null,m=!1;n.innerHTML=x();const i=n.querySelector(".ca-log"),v=n.querySelector(".ca-form"),d=n.querySelector(".ca-input"),y=n.querySelector(".ca-send");function s(o,t){const r=document.createElement("div");r.className=o==="user"?"ca-msg ca-user":"ca-msg ca-bot",r.textContent=t,i.appendChild(r),i.scrollTop=i.scrollHeight}function p(o){let t=n.querySelector(".ca-typing");o&&!t&&(t=document.createElement("div"),t.className="ca-msg ca-bot ca-typing",t.textContent="Typing...",i.appendChild(t)),!o&&t&&t.remove(),i.scrollTop=i.scrollHeight}function S(){m=!0,d.disabled=!0,y.disabled=!0,n.querySelector(".ca-footer").textContent="Interview complete. Thank you for your feedback."}async function k(){try{const o=await fetch(`${g}/start`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({apiKey:u})}),t=await o.json();if(!o.ok)throw new Error(t.error||"Start failed");l=t.sessionId,s("assistant",t.message)}catch{s("assistant","Unable to start the interview right now."),d.disabled=!0,y.disabled=!0}}v.addEventListener("submit",async o=>{if(o.preventDefault(),m||!l)return;const t=d.value.trim().slice(0,500);if(t){s("user",t),d.value="",p(!0);try{const r=await fetch(`${g}/reply`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId:l,message:t})}),f=await r.json();if(p(!1),!r.ok)throw new Error(f.error||"Reply failed");s("assistant",f.message),f.done&&S()}catch{p(!1),s("assistant","Sorry, something went wrong. Please try again.")}}}),k()})();function c(){const e=document.createElement("div");return e.style.position="fixed",e.style.bottom="16px",e.style.right="16px",e.style.zIndex="99999",document.body.appendChild(e),e}function x(){return`
    <div class="ca-card">
      <div class="ca-title">ExitIQ</div>
      <div class="ca-log"></div>
      <form class="ca-form">
        <input class="ca-input" type="text" maxlength="500" placeholder="Share your feedback..." />
        <button class="ca-send" type="submit">Send</button>
      </form>
      <div class="ca-footer">Private, no tracking.</div>
    </div>
  `}function b(){if(document.getElementById("ca-widget-style"))return;const e=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches,a=document.createElement("style");a.id="ca-widget-style",a.textContent=`
    .ca-root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; width: 320px; }
    .ca-card { background: ${e?"#141414":"#ffffff"}; color: ${e?"#f4f4f5":"#111827"}; border: 1px solid ${e?"#303036":"#e5e7eb"}; border-radius: 12px; box-shadow: 0 12px 26px rgba(0,0,0,.16); overflow: hidden; }
    .ca-title { font-size: 14px; font-weight: 600; padding: 10px 12px; border-bottom: 1px solid ${e?"#303036":"#eceff3"}; }
    .ca-log { max-height: 260px; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
    .ca-msg { font-size: 13px; line-height: 1.35; padding: 8px 10px; border-radius: 10px; max-width: 90%; }
    .ca-bot { align-self: flex-start; background: ${e?"#1f2937":"#f3f4f6"}; }
    .ca-user { align-self: flex-end; background: ${e?"#374151":"#111827"}; color: #fff; }
    .ca-form { display: grid; grid-template-columns: 1fr auto; gap: 8px; border-top: 1px solid ${e?"#303036":"#eceff3"}; padding: 10px; }
    .ca-input { border: 1px solid ${e?"#4b5563":"#d1d5db"}; background: ${e?"#111827":"#fff"}; color: inherit; border-radius: 8px; font-size: 13px; padding: 8px 10px; outline: none; }
    .ca-send { border: 0; border-radius: 8px; background: #0ea5e9; color: #fff; font-size: 12px; font-weight: 600; padding: 0 12px; cursor: pointer; }
    .ca-send:disabled { opacity: .5; cursor: not-allowed; }
    .ca-footer { font-size: 11px; color: ${e?"#9ca3af":"#6b7280"}; padding: 0 12px 10px; }
  `,document.head.appendChild(a)}}));
