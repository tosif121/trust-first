importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js');

// Initialize the Firebase app in the service worker by passing in the messagingSenderId.
firebase.initializeApp({
    apiKey: "AIzaSyAzwsg3p9FG5eUkkJQ5tLRmlyZTGDuh8ns",
    authDomain: "trustfirst-7ca66.firebaseapp.com",
    projectId: "trustfirst-7ca66",
    storageBucket: "trustfirst-7ca66.firebasestorage.app",
    messagingSenderId: "995887331703",
    appId: "1:995887331703:web:30f4935e8459e6e6ad8972",
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log(
        '[firebase-messaging-sw.js] Received background message ',
        payload
    );
    // Customize notification here
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/logo.png', // TrustFirst logo
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});
