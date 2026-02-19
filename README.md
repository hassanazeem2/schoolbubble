# 🫧 SchoolBubble

**Your academic command center.** A desktop app that connects to your school LMS and shows courses, assignments, and grades in one bubbly dashboard.

<img width="2540" height="1698" alt="image" src="https://github.com/user-attachments/assets/0f293b3f-fdfe-4224-974a-9fc7fec47311" />
<img width="1262" height="851" alt="Screenshot 2026-02-19 at 12 35 25 AM" src="https://github.com/user-attachments/assets/b0a3d2c2-08d2-4039-a1ab-381ac0b6964a" />




Built with **Electron** + **React** + **TypeScript**.

---

## ✨ Features

- **Canvas (UTSA, UH)** — Sign in with your school account; courses, assignments, and grades sync automatically.
- **D2L Brightspace (Lone Star College)** — Connect to Lone Star D2L at [d2l.lonestar.edu](https://d2l.lonestar.edu/d2l/home).
- **Demo mode** — Try the app with sample data, no login required.
- **Desktop only** — Real LMS login works in the Electron app (in-browser is demo only).

Credentials stay on your device; you log in on the school’s real website.

---

## 🚀 Quick start

```bash
git clone https://github.com/YOUR_USERNAME/schoolbubble.git
cd schoolbubble
npm install --legacy-peer-deps
npm run electron-dev
```

This starts the React dev server and opens the Electron window with the login chooser.

---

## 📦 Scripts

| Command | Description |
|--------|-------------|
| `npm start` | React dev server only (browser) |
| `npm run electron-dev` | Run full app in dev (Electron + React) |
| `npm run build` | Production React build |
| `npm run electron` | Run Electron with existing build |
| `npm run dist` | Build app for current OS |
| `npm run dist-mac` | Build macOS .dmg / .zip |

Distributables go to the `dist/` folder.

---

## 🎓 How login works

1. Choose **UTSA Canvas**, **UH Canvas**, or **Lone Star D2L** in the app.
2. A browser window opens the school’s real login page.
3. Sign in there (SSO, 2FA, etc.) as usual.
4. When the app detects you’re logged in, it syncs courses and grades, then closes the window and shows your dashboard.

Your password is only entered on the school’s site, not in the app.

---

## 🗂 Project structure

```
schoolbubble/
├── electron/
│   ├── main.js       # Window management, login windows, Canvas/D2L scraping
│   └── preload.js    # IPC bridge (Electron ↔ React)
├── public/
├── src/
│   ├── components/   # LoginPage, Dashboard, ClassCard, ClassDetail, etc.
│   ├── pages/        # Dashboard
│   ├── hooks/        # useSchoolData (state + IPC)
│   ├── data/         # mockData for demo mode
│   ├── types/
│   └── utils/
├── package.json
└── README.md
```

---

## 📄 License

MIT (or add your preferred license).
