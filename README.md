# 👔 My Smart Job Tracker 🚀

Hey! This is a project I built to help track job applications. It's way better than a boring Excel sheet and looks really cool with a glass-style UI. I made sure it's super stable so it doesn't crash or lose my data!

## 🌟 Why I built this?
Tracking jobs is hard. I wanted something that:
- Doesn't crash when I refresh (no more blank pages! 🥳)
- Show me cool charts of my progress 📊
- Saves everything automatically to my browser.
- Lets me see a "Marketplace" of random stuff using a real API.

## 🛠️ Things I used (Tech Stack)
- **Frontend:** React + Vite (super fast ⚡)
- **Styling:** Tailwind CSS (Version 4 is awesome!)
- **Animations:** Framer Motion (for those smooth fades ✨)
- **Charts:** Recharts (to see my stats)
- **Icons:** Lucide-React
- **Forms:** React Hook Form + Yup (so I don't enter bad data)

## ✨ Cool Features
- **🏠 Dashboard:** A quick look at how many interviews and offers I have.
- **📝 Add/Edit Jobs:** Easily add companies, salaries, and notes.
- **🔍 Search & Filter:** Find jobs by company name or role. Even filter for Remote jobs!
- **💾 Auto-Save:** Everything stays in `localStorage`, so your data is safe.
- **📥 Export CSV:** Download all your jobs to an Excel-friendly file.
- **🛍️ Marketplace:** A special page that pulls data from a real web API (`dummyjson`).
- **🧽 Clear Data:** A "Panic Button" to wipe everything and start over.

## 🚀 How to run it on your computer
1. **Get the code** and open it in VS Code.
2. **Install the stuff:**
   ```bash
   npm install
   ```
3. **Start the magic:**
   ```bash
   npm run dev
   ```
4. **Open your browser** to `http://localhost:5173` and start tracking!

## 📂 Project Structure (Where is everything?)
- `src/components`: Small bits like the navigation and skeletons.
- `src/pages`: The main screens (Dashboard, Analytics, etc.).
- `src/context`: The "brain" of the app where the data lives.
- `src/utils`: Handy helpers for formatting money and dates.

## 📝 Note
I worked really hard to fix the "infinite render" bugs and the "blank screen" issues. Now it's super fast and iron-clad! 💎

Hope you like it! If you find it useful, let me know! ✌️
