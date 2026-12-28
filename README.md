# OmniHub — Messaging & Social App

A complete, responsive Telegram Web clone built with **React**, **Vite**, **Tailwind CSS**, and **lucide-react**.

## Features

- **Zero Bots**: No bot chats, no bot folders, and no automated replies—100% human-to-human messaging.
- **Persistent State**: All chats, messages, drafts, pinned messages, theme, profile edits, and feed posts persist in `localStorage`.
- **3-Column Responsive Layout**:
  - Left Sidebar: Chat list, folders (`All`, `Friends`, `Groups`, `Unread`), search, and hamburger menu.
  - Center Stage: Chat window with message reactions, replies, voice notes, polls, pinning, and rich context actions.
  - Right Sidebar: Chat info, media summary, pinned messages, and member details.
- **Profile System (Menu → My Profile)**:
  - Customizable **Banner** and **Profile Photo** (upload from device or pick presets).
  - Editable Display Name, `@username`, Bio, and default Privacy (`Public` / `Friends`).
  - Live stats (Posts, Friends, Reposts) and your own posts list.
- **Social Feed (Menu → Feed)**:
  - Post text, photos, or playable videos (local upload or URL).
  - Per-post Privacy toggle (`Public` / `Friends`).
  - Filter by `All`, `Public`, `Friends`, or `My Posts`.
  - Strictly **3 action buttons**: **Heart**, **Comments**, and **Repost**.
- **Dark / Light Mode** toggle.

## Quick Start (Local)

```bash
npm install
npm run dev
```

## Android Debug APK

Push to `main` or run the **OmniHub Android Debug APK** workflow from the GitHub Actions tab. The workflow builds a Capacitor Android wrapper and uploads `OmniHub-debug-apk` as a downloadable artifact.

## Build for Production

```bash
npm run build
npm run preview
```

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Telegram Web Clone with Profile & Feed"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/telegram-web-clone.git
git push -u origin main
```


## Current app status

OmniHub currently runs as an offline-first local preview. Chats, profile edits, reactions, polls, and feed changes are stored on the current device in browser storage. They are not yet shared with other users or synchronized between devices.

The Android debug build packages the web app with Capacitor. The following production services are still required before treating OmniHub as a live social/messaging service:

- User authentication and account recovery
- A hosted database and real-time message delivery
- Cloud media storage and upload permissions
- Push notifications
- A real voice/video calling service
- Server-side authorization, privacy enforcement, and abuse reporting

Voice/video calls and video uploads are intentionally not presented as working features in the offline preview.
