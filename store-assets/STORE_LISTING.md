# Chausar — store listing kit

Everything you need to fill in Google Play Console and App Store Connect for version **1.0.0**.
Copy each block into the matching field. Character limits are shown next to each one.

- **Package / bundle ID:** `com.game.chausar` (cannot change after the first upload)
- **Version:** 1.0.0 (Android versionCode / iOS build number are bumped automatically by EAS, or by hand in `app.json`)
- **Price:** Free · **Ads:** none · **In-app purchases:** none (coins are earned in-game only and cannot be bought)
- **Internet:** not required, no account, no data collected

---

## 1. Google Play

### App name (max 30)
```
Chausar: Royal Indian Board Game
```
(30 characters. Shorter alternative: `Chausar - Ancient Board Game`)

### Short description (max 80)
```
The royal dice game of ancient India. Play offline vs AI, friends or teams.
```

### Full description (max 4000)
```
Step into the royal courts of ancient India and play Chausar — the legendary board game of strategy and luck, famously played in the epic Mahabharata.

Throw the long dice or cast the cowrie shells, race your pieces around the cross-shaped board, capture your rivals, and bring every piece home before anyone else.

★ PLAY YOUR WAY
• Classic Chausar — traditional rules, four pieces each, three long dice
• Quick Game — two pieces each, starting on the board, for a fast match
• Vs Computer — three difficulty levels, from relaxed to ruthless
• Two Players — pass and play with a friend on one device, with one or two armies each
• Team Battle — two against two, partners sitting opposite and winning together
• Challenges — 20 hand-made puzzles with star ratings
• Tournament — win three matches in a row to become champion

★ AUTHENTIC RULES
• Long dice (pasa) with faces 1, 2, 5 and 6, or seven cowrie shells
• Enter with a 1 or 6 (or 6, 10, 25 on cowries)
• Capture opponents to send them back and earn an extra throw
• Safe squares protect your pieces
• In Classic, you must capture before any piece may take the road home

★ BEAUTIFULLY CRAFTED
• Hand-painted royal board, wooden pieces and 3D dice
• Calm, smooth animations and gentle sound effects
• Unlockable boards and avatars

★ LEARN IN MINUTES
• Step-by-step illustrated guide
• Glowing hints show every legal move
• Optional auto-move when there is only one choice

★ 16 LANGUAGES
English, हिन्दी, Español, Français, Português, Deutsch, Italiano, Русский, Polski, Türkçe, 日本語, 简体中文, 한국어, Bahasa Indonesia, ไทย, Tiếng Việt

★ 100% OFFLINE & PRIVATE
No internet needed. No account. No ads. No data ever leaves your phone.

Gather your family, challenge the computer, or test your skill against the ancient game of kings. Your throw!
```

### Category & tags
- **App or game:** Game
- **Category:** Board
- **Tags (pick up to 5):** Board, Dice, Strategy, Classic, Offline
- **Contact email:** your support email (required, shown publicly)
- **Website:** optional

### Release notes for 1.0.0 (max 500)
```
Welcome to Chausar!
• Classic, Quick, Vs Computer, Two Player and Team modes
• Long dice or cowrie shells
• 20 challenges and a tournament
• Illustrated how-to-play guide
• 16 languages, fully offline, no ads
```

### Graphics (files in `store-assets/google-play/`)
| Asset | Requirement | File |
|---|---|---|
| App icon | 512×512 PNG, ≤ 1 MB | `icon-512.png` |
| Feature graphic | 1024×500 PNG/JPEG, ≤ 15 MB | `feature-graphic-1024x500.png` |
| Phone screenshots | 2–8, 16:9, 320–3840 px, ≤ 8 MB | `phone/*.png` (1920×1080) |
| Foldable screenshots | 3–8: one 1:1, one 4:3, one 10:16 portrait; 960–3840 px | `foldable/*.png` |
| 7" / 10" tablet (optional) | 16:9 or 9:16 | reuse `phone/*.png` |

### App content (Policy → App content)
- **Privacy policy:** required. A one-page policy is enough (see the template at the end of this file). Host it on any public URL, for example a GitHub Pages page or Google Sites.
- **Ads:** No, my app does not contain ads.
- **App access:** All functionality is available without special access.
- **Content rating (IARC questionnaire):** category *Game*. Answer **No** to violence, sexuality, language, controlled substances, gambling with real money, user interaction and sharing location. Dice are part of the game, but there is **no real-money gambling and no simulated casino gambling**, so answer No there too. Expected result: PEGI 3 / ESRB Everyone / IARC 3+.
- **Target audience:** 13+ is the simplest choice. If you pick ages under 13, Google applies the Families policy (extra review).
- **News app:** No.
- **Data safety:**
  - Does your app collect or share any of the required user data types? **No**
  - Is all user data encrypted in transit? Not applicable (no data sent). Answer **No data collected**.
  - Do you provide a way for users to request deletion? Not applicable.
  - Result shown to users: *No data collected · No data shared*.
- **Government app:** No. **Financial features:** None. **Health:** No.

### Upload steps
1. Build the signed bundle (see "Building" below) → `app-release.aab`.
2. Play Console → **Create app** → name "Chausar", Game, Free.
3. **Testing → Internal testing → Create release** → upload the `.aab` → add yourself as a tester → roll out. Install from the opt-in link and play a game.
4. Complete **Store listing** (texts and graphics above) and every item under **App content**.
5. **Production → Create release** → promote the same build or upload it again → **Send for review**.

> New personal developer accounts must run a **closed test with at least 12 testers for 14 days** before production access is granted. Start that early.

---

## 2. Apple App Store

### Name (max 30)
```
Chausar: Royal Board Game
```

### Subtitle (max 30)
```
Ancient Indian dice strategy
```

### Promotional text (max 170, can be changed any time without review)
```
The legendary dice game of the Mahabharata, beautifully hand-painted. Play offline against the computer, a friend, or in teams of two. No ads, no account.
```

### Keywords (max 100, comma-separated, no spaces needed)
```
chaupar,pachisi,ludo,dice,board,indian,strategy,offline,cowrie,family,classic,royal,mahabharata
```

### Description (max 4000)
Use the Google Play full description above. It contains no Play-specific wording.

### What's New (1.0.0)
Use the Play release notes above.

### Categories
- **Primary:** Games → Board
- **Secondary:** Games → Strategy (or Family)

### Age rating
Answer **None** to every content question. Answer **No** to *Unrestricted Web Access* and to *Gambling* (no real money and no simulated casino). Result: **4+**.

### App Privacy
- Data collection: **No, we do not collect data from this app** → label *Data Not Collected*.
- Privacy Policy URL: required. Use the same URL as Google Play.

### Export compliance
`ITSAppUsesNonExemptEncryption` is already `false` in `app.json`, so App Store Connect will not ask.

### Screenshots (files in `store-assets/app-store/`)
| Display | Size (landscape) | Folder |
|---|---|---|
| iPhone 6.9" (required) | 2868×1320 | `iphone-6.9/` |
| iPhone 6.5" | 2778×1284 | `iphone-6.5/` |
| iPad 13" (required because `supportsTablet` is on) | 2752×2064 | `ipad-13/` |

Upload 3–10 per display. Smaller iPhone and iPad sizes are scaled down from these automatically.

### Upload steps
1. `npx eas-cli@latest build -p ios --profile production` (needs an Apple Developer account; EAS creates the certificates).
2. `npx eas-cli@latest submit -p ios --latest` → appears in TestFlight.
3. App Store Connect → your app → fill in the fields above → pick the build → **Submit for Review**.

---

## 3. Building the Android release

The app is signed with the existing release key (`credentials.json` + `.secrets/…keystore`, both gitignored).

```bash
# one-time or after changing app.json / plugins
npx expo prebuild -p android --clean

cd android
./gradlew bundleRelease      # → app/build/outputs/bundle/release/app-release.aab  (upload to Play)
./gradlew assembleRelease    # → app/build/outputs/apk/release/app-release.apk     (install on a phone)

# confirm the signature (SHA1 should be 18:8D:BB:…:50:7F)
keytool -printcert -jarfile app/build/outputs/bundle/release/app-release.aab | grep SHA1
```

Before each new Play upload, raise `android.versionCode` in `app.json` (1 → 2 → 3 …) and `version` for user-visible changes, then run prebuild again.

Cloud alternative: `npx eas-cli@latest build -p android --profile production`.

---

## 4. Privacy policy template

```
Privacy Policy for Chausar

Chausar is an offline board game. It does not collect, store, transmit or share any personal information.

• No account or sign-in is required.
• The app does not use the internet, analytics, advertising or tracking.
• Game progress, settings and the name you type are saved only on your device and are removed when you uninstall the app.
• The app does not access your contacts, location, camera, microphone or files.

If this policy changes, the updated version will be posted on this page.

Contact: <your support email>
Last updated: <date>
```
