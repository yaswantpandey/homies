# Homies customer app

## Local booking test

Use an Android emulator, Node.js 24 and the Firebase CLI. Start from the repository root in three terminals with workspace dependencies installed.

1. Start the local Firebase services.

```powershell
Set-Location apps/web/tests/demo
firebase emulators:start --project demo-homies --only auth,firestore
```

2. Load the web service catalog and start the API on port 3001.

```powershell
node apps/web/tests/demo/start.cjs
```

3. With the Android emulator running, install and launch the demo build.

```powershell
Set-Location apps/customer-android
.\gradlew.bat -PhomiesDemo=true :app:installDebug
adb -e shell am start -n com.example.homiesapp/.MainActivity
```

Use the generated **customer** test login in the Android profile or cart. For a simulated location in Civil Lines, run `adb -e emu geo fix 81.834 25.452`. Tap **Set service location**, choose **Use my location** or tap the map, enter a house and street, then confirm. Add a service and place a test booking. Check **Orders** and the [local admin panel](http://127.0.0.1:3001/auth/admin) using the generated **admin** login. Expand the same booking to check its OpenStreetMap pin.

The demo uses emulator-only accounts, local Firestore and real OpenStreetMap tiles. Use fictional addresses. PIN boundaries check coverage only. Each service unit creates one booking. Android defaults to 10 AM India time tomorrow. Tap **Change** in the cart to request another time over the next six days. If an order is interrupted, check Orders before retrying.

## Firebase Android build

Put the original Firebase Android client file at `apps/customer-android/google-services.json`. This file is ignored by Git. The Google Services plugin selects the client for `com.ecotech.homies` in standard debug and release builds. Firebase Auth uses the generated Android resources. Do not put an Admin service account file here.

From `apps/customer-android`, with the Android emulator running, install and launch it with

```powershell
.\gradlew.bat :app:installDebug
adb -e shell am start -n com.ecotech.homies/com.example.homiesapp.MainActivity
```

The Kotlin namespace remains `com.example.homiesapp`. The demo debug build has its own application ID (`com.example.homiesapp`) and uses only `app/src/demo/firebase-demo.json` and local Firebase emulators. Both apps can be installed at the same time.

Use a Firebase account with email/password enabled for this project. Sign-in, local browsing and map selection work independently of the booking server. To load and submit live orders, set `homiesApiUrl` to the deployed HTTPS base URL ending in `/api` in your user-level `gradle.properties` and rebuild. The web server needs Firebase Admin credentials for the same project. Keep those credentials outside the Android project.
