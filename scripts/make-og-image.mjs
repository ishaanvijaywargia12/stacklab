#!/usr/bin/env node
// Renders public/og.png (1200x630) from inline HTML using the local Chrome.
import { chromium } from "@playwright/test";
const html = `<html><body style="margin:0;width:1200px;height:630px;background:#101216;color:#f1f2f4;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;justify-content:center;padding:0 90px;box-sizing:border-box">
<div style="font-size:30px;color:#5b8ff9;font-weight:700;letter-spacing:2px">STACKLAB</div>
<div style="font-size:72px;font-weight:800;line-height:1.05;margin:18px 0 26px">Learn system design<br/>by running it.</div>
<div style="font-size:30px;color:#9aa1ab;max-width:900px">Predict, run, break, recall. Deterministic simulations for Foundations, System Design and Applied AI: RAG, agents and eval gates.</div>
<div style="display:flex;gap:14px;margin-top:44px">${["User", "Cache", "Database", "LLM"].map((n) => `<div style="border:2px solid #2b303a;background:#171a20;border-radius:14px;padding:16px 26px;font-size:26px">${n}</div>`).join('<div style="align-self:center;color:#5b8ff9;font-size:30px">→</div>')}</div>
</body></html>`;
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.screenshot({ path: "public/og.png" });
await browser.close();
console.log("wrote public/og.png");
