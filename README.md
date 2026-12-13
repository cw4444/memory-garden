# 🌿 Memory Garden ✨

*An enchanted space for capturing life's tiny magical moments*

## What is this?

Remember when Instagram was just about sharing photos with friends, before it became all algorithms and influencer culture? Memory Garden brings back that cozy feeling - but just for you.

It's like that Ghibli film where everything feels warm and magical, but it's an app for collecting your daily moments. No likes, no followers, no pressure to be aesthetic - just pure "here's what made me smile today" energy.

## ✨ The Vibe

- Soft Totoro-and-Howl-inspired colors that feel like a warm hug
- Floating sparkles because why not
- Grid view for when you want to admire your collection
- Timeline view for when you're feeling nostalgic
- Little calendar dates that make every moment feel special

## 🎨 Features

- **Add photos or videos** - Capture whatever sparked joy today
- **Write captions** - From deep thoughts to "found a really good pen"
- **Switch between views** - Grid for browsing, timeline for feeling things
- **Keep it local** - Your browser saves each caption and its optional attachment on this device.

## 🌱 How to Use

With Node.js 22 and npm installed, open a terminal in the project folder and run

```bash
npm ci
npm run dev -- --port 5173 --strictPort
```

Open http://localhost:5173 in your browser. Choose **Add Memory**, write a caption, attach a photo or a browser-compatible video if you like, then choose **Save Memory**. The acorn and rainy-day examples step aside as soon as you save your first entry. Use the bin icon to delete an entry permanently.

### Where your memories live

The app uses IndexedDB in this browser profile. Return to the same address and port. Another browser, a different port or a different device opens a separate garden. Anyone using the same browser profile can see your entries.

Keep the original photos and videos. There is no cloud backup or sync. Clearing site data, closing a private session or running short of browser storage can cost you your garden. If a save fails, the form stays open so you can copy the caption or remove the attachment and retry.

### Quick check after changes

Run `npm run build` to check the production build. In the app, save a caption alone, a photo and a short video. Refresh, switch to Timeline and play the video. Cancel a deletion, then confirm it and refresh again. Only the confirmed deletion should stick.
