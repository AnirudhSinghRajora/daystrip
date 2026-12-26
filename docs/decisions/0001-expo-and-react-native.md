# 1. Build with Expo and React Native

Date: 26 December 2026. Status: accepted.

**Choice:** one TypeScript app for Android and iOS, using Expo, React Native, Reanimated and Gesture Handler.

**Why**

- We need both platforms, and interface quality is the main goal.
- Tiimo 1.16.1 for Android uses the same tools, so this level of polish is achievable with them.
- Expo can build widgets for both platforms from TypeScript.
- iOS builds can run in the cloud, and we don't have a Mac.

**Cost**

- The app is larger than a native one.
- Expo releases several times a year, and we have to keep up.
- `expo-notifications` includes Firebase, so Android reminders need our own Kotlin module to stay eligible for F-Droid.

**Considered:** Flutter and Compose Multiplatform. Both need widgets written natively for each platform, and a Mac for iOS builds.
