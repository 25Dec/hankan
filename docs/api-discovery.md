# API Discovery (Mazii & Hanzii)

Reverse engineered via REA (`capture_browser_scenario` on Chromium 159.0.8154.113) and verified with direct HTTP requests on 2026-12-23.

## 1. Mazii — Learning Hub Library (`mazii.net/learning-hub/library`)

All sections on Mazii Library are **public (no login required)**:

| Section | Endpoint | Method & Payload / Params | Verified Total |
| --- | --- | --- | ---: |
| **Bảng chữ cái** | Static Hiragana / Katakana tables | Gojuuon, Dakuon/Handakuon, Youon | 104 + 104 |
| **JLPT Từ vựng (N5–N1)** | `https://mazii.net/api/jlpt` | `POST {"query":5..1,"limit":1000,"page":1,"language":"vi","keyword":""}` | 7,009 |
| **JLPT Ngữ pháp (N5–N1)** | `https://mazii.net/api/jlptgrammar/{5..1}/100/{page}/vi` | `GET` (max 100/page) | 2,163 |
| **JLPT Hán tự (N5–N1)** | `https://mazii.net/api/jlptkanji` | `POST {"query":5..1,"limit":100,"page":1,"language":"vi","keyword":""}` (max 100/page) | 2,229 |
| **Chuyên ngành (122 chủ đề)** | `https://mazii.net/api/specialized/words` | `POST {"kind":"","field":"<code>","dict":"javi","skip":0,"limit":1000,"order":"asc"}` | ~60,303 |
| **Cặp từ trái nghĩa** | `https://mazii.net/api/search/opposite` | `POST {"dict":"javi","page":1,"limit":1000}` | 7,747 |
| **Tự động từ (`vi`)** | `https://mazii.net/api/search/by-kind` | `POST {"dict":"javi","page":1,"limit":1000,"kind":"vi"}` | 2,567 |
| **Tha động từ (`vt`)** | `https://mazii.net/api/search/by-kind` | `POST {"dict":"javi","page":1,"limit":1000,"kind":"vt"}` | 3,486 |
| **Giới từ (`prt`)** | `https://mazii.net/api/search/by-kind` | `POST {"dict":"javi","page":1,"limit":1000,"kind":"prt"}` | 77 |
| **Kanji Hán Việt DB** | `https://mazii.net/db/kanjimini.json` | `GET` static JSON (84 KB) | — |
| **Specialized labels** | `https://mazii.net/assets/i18n/vi.json` (`.specialized`) | `GET` static JSON + group tree in lazy JS chunk | 14 groups + 33 flat |

## 2. Hanzii — Notebook (`hanzii.net/notebook?type=note`)

| Section | Endpoint | Access Boundary | Verified Total |
| --- | --- | --- | ---: |
| **Miễn phí — HSK 3.0 (1–6, 7–9)** | `GET https://api.hanzii.net/api/notebooks/free/hsk_{1..6,7-9}?page=1&limit=500` | **Public** (rate limit 3000/window, includes `m_ja`) | 11,515 |
| **Miễn phí — TOCFL (1–4, 5–6)** | `GET https://api.hanzii.net/api/notebooks/free/tocfl_{1..4,5-6}?page=1&limit=500` | **Public** (includes `m_ja`) | 7,684 |
| **Hán Việt & OpenCC DBs** | `GET https://hanzii.net/db/hanzi.json`, `opencc/{s2tw,tw2s}.json` | **Public** static JSON | — |
| **Ngữ pháp HSK 1–2 (Miễn phí)** | `GET https://api2.hanzii.net/api/search/all/vi/grammar/?key={HSK1,HSK2}` (AES-256-CBC) | **Public** | 204 |
| **Cao cấp (201 sổ tay + Ngữ pháp HSK 3–9, Dịch, Li hợp)** | `GET api.hanzii.net/api/notebooks/premium/{slug}` & `api2.hanzii.net/.../grammar/` | **User VIP only** (local `$env:HANZII_TOKEN` → gitignored `public/data/hanzii-premium/`) | 34,073 từ + 1,530 mẫu |
