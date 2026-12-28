# MalPop Spanish — es.malpop.com (v1.0)

🇪🇸 Spain + 🇲🇽 Mexico / Latin America. **Speak real Spanish, one pop at a time.**
Pure static site (no build step, no external requests, no CDN). 100% original content.

## What's inside — 1,425 searchable items · 10 tabs · 10 UI languages

| # | Tab | Items | Notes |
|---|-----|-------|-------|
| 1 | 🔤 Sounds, letters & stress | **45** | 27 alphabet letters · 12 key sounds (ñ · ll · rr · j · c/z · qu/gu…) · 6 stress & tilde rules · TTS 1.0x / 0.8x / 3× |
| 2 | 📚 Vocab | **500** | 10 categories × 50 (saludos · comida · bebida · viaje · hotel · compras · gente · tiempo · salud · verbos) · 50 SAMPLE / 450 PRO |
| 3 | 🧩 Core Patterns | **300** | beginner 100 · travel 100 · daily 100 · 2 examples each = **600 examples** · formula + slot + nuance · 30 SAMPLE / 270 PRO |
| 4 | 🧳 Travel Survival | **240** | airport 40 · hotel 40 · restaurant & tapas 40 · shopping 30 · transport 30 · doctor 30 · emergency 30 · 35 SAMPLE / 205 PRO<br>+ one-tap **`tel:` 112 (Spain & Europe) · 911 (Mexico) · 091 (Spain police)**<br>+ **9:16 emergency wallpaper generator** (canvas 1080×1920 PNG, dietary phrases, hotel address, `📤 Share`)<br>+ validated Klook affiliate link `https://saleinfo.co.kr/rO5HgH` (`rel="sponsored"`) |
| 5 | 🌎 Spain vs Mexico / LatAm | **100** | palabra 30 · frase 25 · gramática 25 · jerga 20 · accent accordion (🇪🇸 vs 🇲🇽) · 20 SAMPLE / 80 PRO |
| 6 | 📚 Textbook vs Real | **60** | what the textbook says vs what people really say · 12 SAMPLE / 48 PRO |
| 7 | 🌡️ Vibe Slider **50** + 💘 Love & Rizz **30** + Vibe Lab Quiz | **80** | 3 politeness temperatures per scene (casual → polite → formal) · 10 SAMPLE / 40 PRO · rizz 3 groups × 10 · 6 SAMPLE / 24 PRO · 5-question Vibe Lab (wrong answers → SRS) |
| 8 | 🔗 Glue Words | **100** | conector 25 · adverbio 25 · muletilla 25 · **tú ↔ usted pair 25** · plain one-line meaning + real example · 16 SAMPLE / 84 PRO · `data-connectors-100.js` lazy-loaded |
| 9 | 🔁 Review Notebook | — | SRS ladder 1 · 3 · 7 · 14 days (box 0–3), auto-adds quiz/lab misses, manual 🔁 on any card |
| 10 | 🎮 5-Level Quiz | 5 × 8 Q | LV1 Sounds & Stress · LV2 Ordering & Paying · LV3 Travel & Directions · LV4 Spain vs LatAm · LV5 Textbook vs Real · best score saved |

Global tools: **🔍 instant search over all 1,425 items** (60 shown, grouped, with 🔊 / 🐢 / "Open tab ›") with **🎙️ Pro voice search** (follows the UI language) ·
**🔥 Today's 3-Min Course** (streak · 🧊 weekly freeze · 3 steps · 7-day flame calendar) · **🎧 Hands-free continuous listening** (Spanish 1.0x → meaning → Spanish 0.8x → next; 3-line preview, Pro unlimited) · **👑 Pro modal** ($6.99/mo · $49.99/yr −40% · $24.99 lifetime · QA unlock link) · ⭐ saved lists · 🔖 bookmarks.

### 10 learner UI languages
`en · ko · ja · zh · vi · th · fr · de · id · pt` — mobile 5×2 grid, desktop 10×1. Data translations: EN · KO · JA · ZH (other UI languages fall back to EN data).
Top bar links back: **← MalPop → https://malpop.com/**. `translate="no"` · `color-scheme: light only` · cream `#FBF5EA` · orange `#FF5E1A` · no "FREE/무료/gratis" claim text anywhere.

## Files
```
index.html                 markup (10 tabs · 10 languages · emergency bar · wallpaper · modals · HF bar)
styles.css                 design system (+ Spanish overrides at the end: 10-tab grid, 5×2 langs, 3 emergency buttons)
app.js                     vanilla JS app (tabs, search, TTS, SRS, quiz, lab, hands-free, wallpaper, pro)
i18n.js                    UI dictionaries for 10 languages
data-pron.js               45 sound / alphabet / stress cards
data-vocab.js              500 words (10 × 50)
data-patterns.js           300 core patterns + 600 examples
data-survival.js           240 travel phrases (+ tip per phrase, 4 languages)
data-dialects.js           100 Spain vs LatAm comparisons
data-textbook.js           60 textbook vs real cards
data-vibe.js               50 politeness trios (150 lines)
data-rizz.js               30 love & rizz lines
data-connectors-100.js     100 glue words (lazy-loaded on first open of the tab / search / hands-free)
assets/                    mascot & logo WebP, apple-touch-icon, favicon 32/64, icon 192/512/maskable, og-card.png (1200×630)
privacy.html               privacy policy
manifest.json · capacitor.config.json · package.json · robots.txt · sitemap.xml · CNAME (es.malpop.com) · .nojekyll
qa/verify_v1.py            local Playwright QA (175 checks) · qa/out/report_v1.txt + screenshots
```

## QA
```bash
python3 qa/verify_v1.py           # 175 / 175 PASS · writes qa/out/report_v1.txt + qa/out/*.png
python3 -m http.server 8080       # then open http://localhost:8080/
```
Checked: data integrity (counts, uniqueness, 4-language completeness, SAMPLE/PRO split) · 10 tabs × 10 languages ·
0 console errors · 0 page errors · 0 failed requests · 0 broken images · 0 horizontal overflow (1280×900 and 390×844) ·
0 `undefined` · 0 banned "free/무료/gratis" text · TTS rates 1.0/0.8/loop 3× · SRS flow · quiz flow · Vibe Lab · hands-free ·
global search 1,425 · mic Pro gating + language · emergency `tel:` links · wallpaper canvas · Klook link · Pro modal.

## Deploy
GitHub Pages from this repo root (static). `CNAME` = `es.malpop.com`. DNS: CNAME `es` → `<user>.github.io`.
QA hook for previews: `window.MalPopES._setPro(true)` (also the "QA preview: unlock everything on this device" link in the Pro sheet).

© 2026 Onvia Trading Inc.
