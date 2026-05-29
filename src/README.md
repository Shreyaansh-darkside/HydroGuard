# HydroGuard — Complete Setup Guide

A React Native app that gives real-time hydroplaning risk alerts using GPS speed,
live rainfall data, and your tire's tread depth.

---

## What you'll need before starting

| Tool | Purpose | Download |
|------|---------|----------|
| **Node.js** (v18+) | Runs JavaScript on your computer | https://nodejs.org |
| **Expo Go** app | Runs the app on your phone (no cable needed!) | App Store / Play Store |
| **A code editor** | VS Code is recommended | https://code.visualstudio.com |

You do NOT need Xcode or Android Studio to get started. Expo Go handles everything.

---

## Step 1 — Install Node.js

1. Go to https://nodejs.org and download the **LTS** version.
2. Run the installer. After it finishes, open your Terminal (Mac/Linux) or Command Prompt (Windows).
3. Check it worked:
   ```
   node --version
   ```
   You should see something like `v20.11.0`.

---

## Step 2 — Install the Expo CLI tool

In your Terminal / Command Prompt, run:

```bash
npm install -g expo-cli
```

The `-g` flag installs it globally so you can use `expo` from anywhere.

---

## Step 3 — Copy the project files

Place the HydroGuard folder (the one containing `App.js`, `package.json`, etc.)
somewhere convenient on your computer, e.g. your Desktop.

---

## Step 4 — Install all dependencies

In your Terminal, navigate into the project folder and install packages:

```bash
cd HydroGuard
npm install
```

This downloads ~200MB of libraries into a `node_modules` folder.
It only needs to be done once. This may take 2–5 minutes.

---

## Step 5 — Get a free weather API key

The app uses OpenWeatherMap to get real rainfall data (it's free).

1. Go to https://openweathermap.org and click **Sign in / Create account**
2. After logging in, click your username → **My API keys**
3. Copy the default key (looks like: `a1b2c3d4e5f6...`)
4. Open `src/utils/weatherApi.js` in your code editor
5. Replace `'YOUR_OPENWEATHERMAP_API_KEY'` with your key:
   ```js
   const API_KEY = 'a1b2c3d4e5f6...'; // your actual key
   ```
6. Save the file.

> ⚠️ New API keys take ~10 minutes to activate. The app works without it
> (rainfall will show as 0) while you wait.

---

## Step 6 — Run the app

In your Terminal (inside the HydroGuard folder):

```bash
npx expo start
```

A QR code will appear in your Terminal.

---

## Step 7 — Open on your phone

1. Install **Expo Go** on your phone from the App Store (iOS) or Google Play (Android).
2. Make sure your phone and computer are on the **same Wi-Fi network**.
3. Open Expo Go, tap **Scan QR code**, and scan the code from your Terminal.
4. The app will load on your phone in about 30 seconds!

---

## File structure explained

```
HydroGuard/
├── App.js                        ← Root: navigation + app setup
├── app.json                      ← Expo app configuration
├── package.json                  ← Dependencies list
└── src/
    ├── context/
    │   └── AppContext.js         ← Global state (vehicles, settings)
    ├── hooks/
    │   ├── useLocation.js        ← GPS speed tracking
    │   └── useWeather.js         ← Live weather data
    ├── screens/
    │   ├── DashboardScreen.js    ← Main driving screen
    │   ├── VehiclesScreen.js     ← Add/edit vehicles & tread depth
    │   ├── FleetScreen.js        ← Fleet manager view
    │   └── SettingsScreen.js     ← App preferences
    ├── components/
    │   ├── RiskGauge.js          ← Animated arc gauge
    │   ├── MetricCard.js         ← Speed / rainfall card
    │   ├── AlertBanner.js        ← Colour-coded risk alert
    │   └── TreadBar.js           ← Tread depth progress bar
    └── utils/
        ├── theme.js              ← Colours, spacing, design tokens
        ├── riskEngine.js         ← Hydroplaning risk algorithm
        ├── weatherApi.js         ← OpenWeatherMap API calls
        ├── storage.js            ← Local data persistence
        └── notifications.js     ← Push alert setup
```

---

## How to use the app

1. **First launch** → tap "Add your vehicle" on the Drive tab
2. **Enter** your vehicle name, type (sedan/SUV/truck), and tire tread depth in mm
3. **Drive** → the app reads your GPS speed automatically
4. **Weather** pulls automatically from OpenWeatherMap every 2 minutes
5. **Risk score** updates in real time as you drive
6. **Notifications** fire when risk exceeds your threshold (default: 65%)

---

## Common problems & fixes

**"Weather shows 0 mm/h always"**
→ Check your API key in `src/utils/weatherApi.js`. New keys need ~10 min to activate.

**"Speed always shows 0"**
→ GPS speed only works on a physical device (not Expo's web preview). Allow location permissions when prompted.

**"Module not found" errors after `npm install`**
→ Try deleting `node_modules` and running `npm install` again.

**App reloads slowly**
→ Press `r` in the Terminal to manually reload. Press `j` to open the debugger.

**Notifications don't appear**
→ Notifications require a physical device AND granted permission. Check Settings → Notifications → Expo Go.

---

## Making it your own — next steps

1. **Backend for fleet**: Set up a simple Firebase or Supabase database so multiple
   drivers can share data with the fleet manager in real time.

2. **OBD-II speed**: Use `react-native-ble-manager` to read speed directly from
   your car's OBD-II port for more accurate data than GPS.

3. **Map view**: Add `react-native-maps` to show each vehicle on a live map.

4. **Tread wear estimation**: Log mileage over time and auto-decrement tread depth
   estimates so drivers get proactive replacement reminders.

5. **Build for app stores**: Run `expo build:android` or `expo build:ios` to generate
   installable app files. Requires an Apple Developer ($99/yr) or Google Play ($25 once) account.

---

Built with Expo, React Native, OpenWeatherMap, and expo-location.
