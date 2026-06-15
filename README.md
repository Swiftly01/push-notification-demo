# Push Notifications Demo (React + Firebase Cloud Messaging)

A small React app (Vite, plain JavaScript) that registers the browser for push
notifications via Firebase Cloud Messaging, shows the device token, and
displays incoming messages in a live feed.

## 1. Install and run

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Notifications
work on `localhost` without HTTPS — for any other host you'll need a valid
SSL certificate.

## 2. Try it out

1. Click **Enable notifications** and accept the browser permission prompt.
2. A device token will appear — this uniquely identifies this browser
   for push delivery.
3. Click **Copy** to grab the token.

## 3. Send a test push

The easiest way to test without your backend running:

1. Go to the [Firebase Console](https://console.firebase.google.com/) →
   your project (`mokanik-app`) → **Cloud Messaging** → **Send your first
   message** (or "New campaign" → "Notifications").
2. Write a title/body, then under **Target**, choose **Send test message**
   and paste the device token from the app.
3. Send it. If the tab is open and focused, it appears in the **Live message
   feed**. If the tab is in the background or closed, it shows as a system
   notification (handled by `public/firebase-messaging-sw.js`).

## 4. Connect to your NestJS backend

Edit `BACKEND_URL` near the top of `src/components/PushNotifications.jsx`:

```js
const BACKEND_URL = "http://localhost:3000"; // or your deployed API URL
```

Your NestJS backend needs an endpoint like:

```
POST /notifications/register-token
Body: { "token": "<the device token>" }
```

which stores the token (typically alongside a user ID), and later uses the
`firebase-admin` SDK's `getMessaging().send()` to push messages to that
token.

## Project structure

```
public/
  firebase-messaging-sw.js   # handles push while the app is in the background
src/
  firebase.js                 # Firebase config + messaging setup
  hooks/useFcmToken.js         # permission, token retrieval, foreground listener
  components/PushNotifications.jsx  # UI: status, token, live feed
  App.jsx
  main.jsx
```

## Notes

- The Firebase `apiKey` and VAPID key in this project are meant to be public
  client-side values — Firebase access is controlled by security rules /
  App Check, not by hiding these.
- If notifications show as "blocked", the user previously denied permission.
  They'll need to re-enable it from the browser's site settings.
- Replace `public/icon.png` with your own app icon if you'd like a custom
  notification icon.
