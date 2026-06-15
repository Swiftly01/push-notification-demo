// This file MUST live in the public/ folder so it's served from the
// root of your site (e.g. https://yourapp.com/firebase-messaging-sw.js)

importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAD5fA_NjuZerOt_YNDQ3vLSOMK-Jbb7sY",
  authDomain: "mokanik-app.firebaseapp.com",
  projectId: "mokanik-app",
  storageBucket: "mokanik-app.firebasestorage.app",
  messagingSenderId: "462229284274",
  appId: "1:462229284274:web:1a422e2f4b0e6ca48770ab",
});

const messaging = firebase.messaging();

// Fired when a push arrives while the app/tab is NOT in focus
messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || "New notification";
  const options = {
    body: payload.notification?.body,
    icon: "/icon.png",
    data: payload.data,
  };

  self.registration.showNotification(title, options);
});

// When the user clicks the notification, open/focus a URL
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/";
  event.waitUntil(self.clients.openWindow(url));
});
