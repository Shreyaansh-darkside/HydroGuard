# 🚗 HydroGuard — Real-Time Tire Hydroplaning Risk Detection

> A cross-platform mobile app that warns drivers about tire hydroplaning risk **before it happens** — by fusing live weather, GPS speed, tire tread depth, and vehicle data into a single real-time hazard score.

Built with React Native & Expo.

---

## 📖 Overview

Hydroplaning — when a layer of water lifts your tires off the road — is a leading cause of wet-weather accidents, and most drivers get **no warning** before they lose grip. HydroGuard tackles this with software-based **sensor fusion**: it combines four independent data streams into one continuously-updated risk score and alerts the driver hands-free, the way an ADAS (Advanced Driver Assistance System) would.

It serves both **individual drivers** and **fleet managers**.

---

## ✨ Key Features

- **Real-time risk scoring** — a live 0–99 hydroplaning hazard score, updated continuously while driving
- **Sensor fusion engine** — weighs rainfall (35%), GPS speed (45%), and tread depth (20%), adjusted by vehicle type/weight across 5 vehicle classes
- **Hands-free voice alerts** — tiered spoken warnings at 35% / 65% / 80% thresholds so drivers never look down
- **Predictive route analysis** — enter a destination and see a hydroplaning forecast across your *entire route* before you leave, sampled at multiple waypoints
- **Fleet monitoring** — dashboard for managers to track multiple vehicles, sorted by risk
- **Multi-vehicle profiles** — store tire and vehicle details locally for each car
- **Configurable alerts** — adjustable risk thresholds, units (km/h / mph), and weather refresh intervals

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React Native 0.81, Expo SDK 54 |
| **Language** | JavaScript (ES2022+), React 19 |
| **Navigation** | React Navigation v7 (bottom tabs) |
| **State** | React Context API + Hooks |
| **Device APIs** | expo-location (GPS), expo-notifications, expo-speech (TTS) |
| **Storage** | AsyncStorage (on-device persistence) |
| **External APIs** | OpenWeatherMap (weather + geocoding), OSRM (routing) |
| **Graphics** | react-native-svg (custom risk gauge), Ionicons |
| **Logic** | Custom weighted risk-scoring algorithm |

---

## 🧠 How the Risk Engine Works

The core algorithm normalizes each input to a 0–1 scale, applies weighting, and factors in vehicle weight:

```
riskScore = (speedFactor × 0.45 + rainFactor × 0.35 + treadFactor × 0.20)
            × vehicleWeightModifier × 100
```

- **Speed** — higher speed reduces the time tires have to channel water away
- **Rainfall** — more standing water raises risk
- **Tread depth** — shallower tread evacuates less water (risk climbs sharply below 4mm)
- **Vehicle type** — heavier vehicles have higher tire-contact pressure, slightly lowering risk

This mirrors the multi-input decision-making used in real driver-assistance systems.

---

## 📱 Screens

| Screen | Purpose |
|--------|---------|
| **Drive** | Real-time dashboard — live gauge, speed, rainfall, tread, alerts |
| **Route** | Predictive risk forecast along a planned journey |
| **Vehicles** | Add/edit vehicles and tire tread depth |
| **Fleet** | Manager view of all vehicles ranked by risk |
| **Settings** | Units, alert thresholds, voice toggle, refresh rate |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) (v18 or newer)
- The **Expo Go** app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))
- A free [OpenWeatherMap API key](https://openweathermap.org/api)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/hydroguard.git
cd hydroguard

# 2. Install dependencies
npm install

# 3. Add your OpenWeatherMap API key
#    Open src/utils/weatherApi.js and replace:
#    export const API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY';

# 4. Start the development server
npx expo start
```

Then scan the QR code with Expo Go on your phone. If your phone and computer
are on different networks, use tunnel mode:

```bash
npx expo start --tunnel
```

---

## 📂 Project Structure

```
HydroGuard/
├── App.js                    # Root: navigation + app setup
├── app.json                  # Expo configuration
└── src/
    ├── context/              # Global state (AppContext)
    ├── hooks/                # useLocation, useWeather
    ├── screens/              # Drive, Route, Vehicles, Fleet, Settings
    ├── components/           # RiskGauge, MetricCard, AlertBanner, TreadBar
    └── utils/                # riskEngine, weatherApi, routeApi, speech, storage
```

---

## 🗺️ Roadmap

- [ ] Cloud backend (Firebase/Supabase) for live fleet sync
- [ ] Live map view with risk points plotted along the route
- [ ] Automatic tread-wear estimation from logged mileage
- [ ] Trip history and risk logging
- [ ] OBD-II integration for direct vehicle speed data

---

## ⚠️ Disclaimer

HydroGuard is a driver-assistance aid, not a substitute for safe driving judgment.
Risk scores are estimates based on available data and should not be solely relied upon.
Always drive according to actual road conditions.

---

## 📄 License

Released under the MIT License — free to use and modify.

---

*Built with React Native & Expo. Feedback and contributions welcome.*
