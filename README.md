# Qur'an Web App

![Status Proyek](https://img.shields.io/badge/Status-Beta-green?style=flat-square)
![Badge Lisensi](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

## 📖 Description

This project was developed with the purpose of learning React.Js. Why choose the Qur'an as its focus? Because the developer (currently just myself), under the name Lucid Dreamworks Devs, has a vision to create something beneficial for humanity, especially for those who share the same faith as the current developer (Islam).

## 🚀 The technology used

- React + Next.js
- TypeScript
- Tailwind CSS
- Qur'an text & fonts (choice in Settings):
  - Uthmani Madinah (default): Uthmani Hafs v20 (KFGQPC) from [QuranEnc](https://quranenc.com/downloads/assets/Hafs_20.zip), paired with its `Quran_text.csv` Uthmani text
  - Indonesian Standard (MSI): text from the Qur'an Kemenag API (LPMQ), with the LPMQ Isep Misbah font
  - IndoPak: text from Quran Foundation/QUL, with the Indopak Nastaleeq font by QuranWBW
  - Font sources/licenses: `app/fonts/FONTS-LICENSES.md`; data scripts: `scripts/fetch-msi.mjs`, `scripts/fetch-indopak.mjs`
- Tajwid color data (ALPHA, off by default): [quran-ws/quran-tajweed](https://github.com/quran-ws/quran-tajweed) (CC BY 4.0), rebuilt with `pnpm tajweed:build`
- API source: [Islamic Content Developer Portal](https://dev.islamiccontent.org/) ([docs](https://dev.islamiccontent.org/docs)) — the service used is the **QuranEnc** (Encyclopedia of the Noble Qur'an) REST API at `https://quranenc.com/api/v1`, as listed in that portal. QuranEnc's own docs: [quranenc.com/en/home/api](https://quranenc.com/en/home/api), [openapi.json](https://quranenc.com/openapi.json), [llms.txt](https://quranenc.com/llms.txt) (no auth/sign-up; Indonesian translation: Ministry of Religious Affairs / Kemenag)
  - Note: `dev.islamiccontent.org` is the documentation/developer portal only — it is **not** the API host. Fetching `https://dev.islamiccontent.org/api/v1/...` returns 404 (verified 2026-12-27); the API base stays `https://quranenc.com/api/v1`. See `AGENTS.md` for the full endpoint map and roadmap.

## ✨ Lucid Dreamworks Devs

- **Noval S (Nosora)**
  - Email: [novalsofyan.business@gmail.com](mailto:novalsofyan.business@gmail.com)
  - LinkedIn: [Noval S](https://www.linkedin.com/in/novalsofyan/)
