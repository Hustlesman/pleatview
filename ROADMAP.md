# PleatView roadmap

**Goal: PleatView on every store by Friday 2 April 2027.** That means:

- the TV app is installable from Google Play (Google TV / Android TV) and the Amazon
  Appstore (Fire TV), and LG and Samsung TVs have their own store apps,
- the same app installs from Google Play on Android phones, tablets and Chromebooks, and
  from the Amazon Appstore on Fire tablets; iPhones and iPads use the web player,
- it has been validated on real hardware, including a 30-day soak,
- the Home Assistant integration is in the HACS default list (done 2 Nov),
- install guides live on [pleatview.hustlesman.com](https://pleatview.hustlesman.com).

Dates include store review times.

**Principle: as little interaction as possible.** Every step a person has to take is a
step to remove. Setup should be: install the app from the TV's store, press one button to
add the integration, confirm the discovered TV and press OK on it. Nobody should need adb,
a computer, or to type a password with the remote. The same goes for running the project:
checks, the website and releases run on their own.

**Principle: a thin agent.** The apps on the screens stay small: they show pages, play
media, report their state and keep their own keys. Everything else lives on the controller
side, in Home Assistant's integration or the renderer: rendering, schedules,
policies, credentials and logs. A feature goes into the screen's app only when it can't
work anywhere else, such as decoding video or the screen's power. Cheap screens keep up,
and there's one place to fix and to audit.

## Status

Last updated 17 November 2026. **Current milestone: M1** (M0 finished early).

| Milestone | Target | Needs first | Status |
| --- | --- | --- | --- |
| [M0](#m0--foundation) Foundation | Fri 6 Nov 2026 | — | Done 28 Oct |
| [M1](#m1--validated-on-real-android-tv-hardware) Validated on real Android TV hardware | Fri 20 Nov 2026 | M0, devices | In progress |
| [L1](#l1--linux-app) Linux app for mini PCs and Raspberry Pi, alongside M1 and M2 | Fri 18 Dec 2026 | — | In progress |
| [M2](#m2--public-beta) Public beta, Google Play closed test, phones and tablets | Fri 4 Dec 2026 | M1, 12 beta testers | In progress |
| [R1](#r1--rendering-for-many-screens) Rendering for many screens: several renderers, chosen per TV | To be scheduled | — | Not started |
| [S1](#s1--secure-remote-management) Secure remote management: over the internet, a VPN or zero-trust access | To be scheduled | M3's encryption, M4's protocol v2 | In progress |
| [M3](#m3--google-play-and-amazon-appstore) Google Play and Amazon Appstore | Fri 15 Jan 2027 | M2, store reviews | In progress |
| [M4](#m4--web-player) Web player for any TV browser | Fri 29 Jan 2027 | M3 submitted | Not started |
| [M5](#m5--lg-and-samsung-apps) LG and Samsung apps submitted | Fri 5 Mar 2027 | M4, test TVs | Not started |
| [M6](#m6--on-every-store) On every store | Fri 2 Apr 2027 | M5 approvals, 30-day soak | Not started |
| [M7](#m7--iphone-and-ipad-app) iPhone and iPad app | Fri 14 May 2027 | M4, Apple developer account | Not started |
| [V1](#v1--vr-headsets) VR headsets: dashboards and media in the headset, and what it shows, for those who look after it | After the 1.0.19 release | Upkeep (1.0.19), a test headset | Not started |

Progress is tracked in [GitHub milestones](https://github.com/Hustlesman/pleatview/milestones).
Bugs and features for the current milestone are [issues](https://github.com/Hustlesman/pleatview/issues);
each later milestone gets its issues when it starts.

**Want to help?** Tell us about a device that works or doesn't, report a bug, or try new
versions early in the closed test ([#9](https://github.com/Hustlesman/pleatview/issues/9)).

Done so far: the latest release is published as a signed release with build attestations
(each milestone ends with the next minor release). PleatView is on Google Play
and on the Amazon Appstore for Fire TV. One command (`tools/e2e/run.py`) tests the Android app and
the Home Assistant integration together, on an Android TV emulator or a real TV: the demo,
pairing, automatic sign-in, kiosk mode, casting, cameras, notifications, sign-ins, page
steps, standby, updates, and recovery from a Home Assistant restart and from a frozen page.
Phone and tablet emulators add touch, turning the screen and the lock screen.
`tools/e2e/linux.py` checks the Linux app the same way in Docker. A Fire TV Stick and a
Chromecast HD pass the automated checks, and both ran a 42-hour soak test without a crash.
Security reviews on 2 and 14 Nov, with attacks from the network, from screens and from the
pages they show, fixed what they found. The apps, the integration, the renderer and
PleatView Light have unit tests that run on every change. Home Assistant can
render a TV's dashboards and stream them to it, on its own machine or on renderers elsewhere,
also for PleatView Light on the smallest boards. The Android app, the phone page and the
integration are translated into 10 languages besides English, chosen from where Home
Assistant is used most.

## How we stay on track

1. **One milestone at a time.** Store reviews run in the background.
   When a milestone is only waiting on a reviewer, the next one may start.
2. **Done means every exit box is ticked.** Not "mostly done".
3. **New ideas go to the [parking lot](#parking-lot)** and are only looked at between
   milestones.
4. **P1 bugs are fixed immediately, in any milestone.** P1 means a crash, failed pairing,
   a dashboard that won't load, or a security issue. Everything else waits for the next
   milestone's scope.
5. **A late milestone loses scope, not its date:** the rest goes to the parking lot.
6. **Every milestone ends with a tagged release** and a changelog.

## M0 — Foundation

*Fri 6 Nov 2026.* The project can be built, tested, released and found.

- [x] Code on GitHub ([Hustlesman/pleatview](https://github.com/Hustlesman/pleatview)), MIT license
- [x] App ID `com.hustlesman.pleatview`; integration manifest has documentation, issue tracker and code owner
- [x] CI workflow: app tests, lint and build; integration tests; hassfest; HACS validation
- [x] Website and privacy policy in `site/`, deployed by GitHub Pages
- [x] Release workflow: a version tag builds the signed APK and app bundle and publishes a GitHub release
- [x] Repository description and topics set (the HACS check needs them)
- [x] Install without a computer: Downloader plus `pleatview.hustlesman.com/apk`, which always serves the newest release
- [x] "My Home Assistant" buttons that open PleatView in HACS and start its setup
- [x] Setup ends at the PIN: a dedicated user by default, other sign-in methods under Reconfigure
- [x] Release key in GitHub secrets; `tools/bump-version.sh` keeps app and integration versions in step
- [x] `pleatview.hustlesman.com` live over HTTPS
- [x] v0.1.1 tagged and published ([release](https://github.com/Hustlesman/pleatview/releases/tag/v0.1.1))
- [x] Work tracked in GitHub milestones and issues

**Exit:** CI green on `main`, the site is live, and a signed v0.1.1 APK can be downloaded
from GitHub Releases.

## M1 — Validated on real Android TV hardware

*Mon 9 → Fri 20 Nov 2026.* Prove it works on the devices people own, for days at a time.

- [x] `docs/test-plan.md`: the checklist run per device and per release. It covers
      discovery, pairing, automatic sign-in, kiosk, zoom, switching and rotating
      dashboards, video (MP4, HLS, RTSP), cameras (HLS, WebRTC cards, Frigate),
      text-to-speech announcements, notifications in and over other apps, standby and
      wake, launch at boot, re-pairing after a data wipe, network loss and Home
      Assistant restarts.
- [x] Scripted end-to-end test in `tools/e2e` (emulator and Home Assistant in Docker),
      runnable with one command
- [ ] Test plan passed on: Google TV Streamer, Chromecast with Google TV (HD, the
      low-memory worst case), a TV with Google TV built in, Fire TV (Fire OS 7 or 8).
      Done on a Fire TV Stick (3rd Gen, Fire OS 7.7, 1 GB) and a Chromecast with Google TV
      (HD, Android TV 14, 1.4 GB): every automated check (`tools/e2e/run.py --device`), and
      by hand: it opens by itself after a reboot; updates, reinstalls and moving between
      the store and GitHub builds keep the TV's entity and settings (a reinstall asks for
      the new PIN); notifications show over other apps; `show_dashboard` brings PleatView
      back in front; the menu leads to *Display over other apps*; removing the integration
      returns the TV to its setup screen and deletes its Home Assistant user; and both
      "My Home Assistant" buttons work on Home Assistant 2026.11. Still to do: the Google
      TV Streamer, a TV with Google TV built in, and a sign-in on a real site
- [x] Home Assistant versions: oldest supported (2025.1), current stable, beta. Every check
      passes on 2025.1.4, 2026.10.4 and 2026.11, and passed on the 2026.11 beta before it.
      The matrix runs again before each release
- [x] Soak on the Chromecast HD and the Fire TV Stick with `tools/soak/run.py`: a busy
      household, a live camera and rotation on, for 42 hours on both (the 30-day soak is in
      M6). No crashes, and PleatView's memory stayed flat (Chromecast +0.2 %, Fire TV −3 %).
      Both recovered from a Home Assistant restart, and the Fire TV from Fire OS closing
      PleatView to free memory. A Wi-Fi drop that left a page frozen led to a fix: PleatView
      now rebuilds a page that stops answering
- [x] Decide the foreground-service type Google Play will accept: `connectedDevice`
      (Home Assistant controls the TV over the network), with Wi-Fi kept optional
- [x] Ask for "Display over other apps" from the PleatView menu on TVs that have that
      settings screen, with adb only as the fallback
- [x] Test plan covers installing with Downloader and the "My Home Assistant" buttons.
      Downloader with `pleatview.hustlesman.com/apk`, then discovery and the PIN, works on
      the Fire TV and the Chromecast, and so do both buttons
- [x] Fixes from the first hardware run: Webpage dashboards (Grafana, OpenSearch…) open
      the site directly, with the zoom, instead of in Home Assistant's frame; a
      discovered TV goes straight to the PIN; the setup screen has a QR code for phones
- [x] PleatView comes back by itself when someone leaves it in another app and nothing has
      played sound for a while (10 minutes by default)

**Exit:** the test plan passes on all four devices, the soak passes, v1.1.0 is released.

## L1 — Linux app

*Thu 5 Nov → Fri 18 Dec 2026*, alongside M1 and M2, for the many people who run dashboards
on Ubuntu mini PCs and Raspberry Pis connected to screens. The beta package came out with
v1.0.9.

The same integration and protocol v1 as the Android app, so a Linux screen is discovered,
paired with a PIN and controlled like a TV. It's an Electron app: the same Chromium engine
as Android's WebView, H.264 and AAC built in, and builds for x86-64 and ARM64. Its own
screens (setup, cards, media, menu) are web pages, a start for the M4 web player.

- [x] Protocol v1 server ported from the Android app, with unit tests: pairing, commands,
      configuration, sign-in requests, events
- [x] Discovered over mDNS, paired with the PIN, signs in to Home Assistant without a login
      page, kiosk mode, notification cards, video, audio and announcements, cameras in
      picture-in-picture, standby; checked in Docker against a Home Assistant
- [x] Sign-ins for dashboards behind a login form or a password prompt, as on Android:
      asked on the screen and from a phone's code, filled in by themselves afterwards, saved
      only once the site accepts them, encrypted
- [x] `turn_off` puts the screen to sleep: wlopm (wlr-randr under cage), xset, and HDMI-CEC
      standby for TVs on either of a Raspberry Pi's HDMI ports
- [x] `.deb` packages for x86-64 and ARM64 on each GitHub release, with checksums and
      build attestations, installed with two commands from the README and the site; an APT
      repository later
- [ ] Starts with the computer: a desktop autostart entry, or a kiosk session (cage) on
      Ubuntu Server and Raspberry Pi OS Lite, set up by one command (the desktop entry
      works on a Raspberry Pi 5, the kiosk session on Raspberry Pi OS Lite on a Raspberry Pi
      Zero 2 W; Ubuntu Server still to check)
- [x] End-to-end checks against a real Home Assistant, as `tools/e2e/run.py` does for
      Android, in Docker on a virtual screen (`tools/e2e/linux.py`: from pairing, one-press
      pairing, sign-ins and page steps to standby and a Home Assistant restart)
- [x] **Rendered dashboards** ([Render on Home Assistant](docs/render-on-home-assistant.md)),
      as on Android (on a Raspberry Pi Zero 2 W it plays, but its 512 MB leave little to
      spare, hence the light client)
- [x] **A light client for the smallest boards**, such as a Raspberry Pi Zero 2 W with
      512 MB: no browser, only the stream Home Assistant renders, decoded by the board's H.264
      hardware. Discovered, paired and controlled like any screen ([light/](light/README.md),
      Python's standard library and mpv): on a
      Raspberry Pi Zero 2 W it plays a 1080p rendered dashboard with no dropped frames at
      about 10 % CPU and 45 MB, where the Electron app swapped and dropped two frames in three
- [x] **Screens on their side**: *Screen mounted* in each screen's
      settings (portrait either way, or upside down). The Linux app turns its picture through
      the compositor; for PleatView Light the renderer draws the page upright and turns the
      stream, and Light turns its own text. Checked on the Raspberry Pi Zero 2 W's portrait
      screen
- [ ] Checked by hand on an Ubuntu mini PC, a Raspberry Pi 5 and a Raspberry Pi 4
      (video decoding, screen power, HDMI-CEC, touch screens). Raspberry Pi 5 with
      Raspberry Pi OS 13, a monitor and a TV (sound over HDMI): done, except HDMI-CEC and
      touch. A wall of nine live streams played on it for 48 hours without a restart and
      with steady memory; it needs a cooler, or it reaches 85 °C and slows itself down

**Exit:** the beta package passes the test plan, minus Android-only items, on the three
devices above, the light client plays a rendered dashboard on a Raspberry Pi Zero 2 W, and
the README covers installing both.

## R1 — Rendering for many screens

*To be scheduled.* [Render on Home Assistant](docs/render-on-home-assistant.md)
(1.0.14) gives each TV one address for one renderer. That suits a home with a slow TV or
two, not a control room: think two 16-channel NVRs on a wall of eight TVs, four cameras each,
driven by the cheapest 1 GB Google TV sticks. A renderer shows up to 8 screens, Home
Assistant OS runs only one copy of the app, and a renderer on another machine would be open
to the network.

- [x] **Renderers as entries, with an alias** ("Rack A"). The app on Home Assistant OS is
      found by itself. A renderer on another Linux machine (Docker, or a package like the
      Linux app's) announces itself on the network and pairs with a PIN, like a screen, then
      reports to PleatView in Home Assistant (in Docker so far; the entry's name is the alias)
- [ ] **Renderer sign-in, encrypted:** the renderer's API takes only the token from pairing,
      over TLS with the renderer's own certificate, which Home Assistant pins when pairing.
      A renderer on another machine is then safe on the network (done so far: tokens, and
      HTTPS with its own certificate or yours, pinned when pairing)
- [x] **A renderer per TV from a list:** *The TV renders itself*, each renderer by its alias, or
      *Automatic* (the least busy renderer)
- [x] **Load in Home Assistant:** each renderer as a device, with screens in use out of its
      maximum, processor and memory, so you can see when to add one
- [ ] **One stream for several TVs** showing the same dashboard at the same size, rendered once
- [x] **Notifications, cameras and sound in the stream**, so a screen that only plays the
      stream (the light client) gets them too: notifications and cameras, drawn by the
      renderer, and the pages' sound, in step with the picture to within a frame
- [ ] **A sizing guide**, measured: what a wall of four camera sub-streams costs the renderer,
      and the hardware for eight such walls

**Exit:** eight TVs, four cameras each, on two renderers chosen from the list; stopping one
renderer leaves the other's walls playing, and its own come back when it does.

## S1 — Secure remote management

*To be scheduled.* Manage screens away from home and across
sites, over the internet, a VPN or zero-trust network access (ZTNA), and meet the basic
security requirements that businesses and installers are asked about. It builds on M3's
encrypted connections and M4's protocol v2, where screens connect out to their controller.
The screen's part stays small: a key, TLS and one connection out. Expiry, revocation, logs
and policies live in the controller.

- [ ] **Screens connect out**, over TLS 1.3 only. Nothing on a screen listens for the
      internet, so no port is opened, and it works behind NAT, a VPN or a ZTNA connector. The
      local server is only for setup on the home network, and can be turned off
- [x] **A key for each screen and renderer,** made on the device and kept in its key store
      (the Android Keystore, for one). Pairing registers its public key, and the device
      proves who it is with it on every connection. No shared secret travels
- [ ] **Short-lived, revocable credentials:** tokens expire and renew by themselves, a
      removed screen is cut off at once, and keys can be replaced without pairing again
- [ ] **An audit log** in the controller: pairings, sign-ins, commands and setting changes,
      with who and when, kept for a set time and exportable
- [x] **A security baseline** ([docs/security-baseline.md](docs/security-baseline.md)): each
      provision of ETSI EN 303 645, the baseline for connected consumer devices, and how
      PleatView meets it, with a threat model for remote management and a check against the
      EU Cyber Resilience Act's essential requirements. A self-assessment that anyone can
      verify, not a certificate, with its gaps listed
- [ ] **Protocol v2** ([specification](docs/protocol-v2.md)): screens connect out over TLS
      1.3, enrol with a token after pairing or with a code from anywhere, and prove their key
      (P-256) on every connection. Done in 1.1: the Android and Linux apps and PleatView Light,
      with each new screen allowed by the person in front of it. Next: Home Assistant, with M4
- [x] **A renderer at the site connects out** ([specification](docs/renderer-connect-out.md)):
      it renders for the site's PleatView Light screens there, for a controller elsewhere, over
      one connection out with its own key. The site decides what the controller gets; pages
      from the controller go through a filter that keeps them off the site's network. Done in
      1.1: rendering; in 1.1.4: the site's Home Assistant shared through it (the entities the
      site lists, cameras streamed by the renderer, its token kept there), the site's screens
      found for the controller and added there as on its own network (OK on the screen, or its
      PIN), and screens set up with it moved to the controller when the site allows

**Exit:** a screen on another network is paired, controlled and removed through a ZTNA
connector and over the open internet, with no open port at the screen's end, and the
baseline is published.

## M2 — Public beta

*Mon 23 Nov → Fri 4 Dec 2026.* Real users, real feedback, and the testers Google Play
requires.

- [ ] The public beta announced on the Home Assistant Community forum and r/homeassistant
- [x] GitHub issue templates: bug report (device, OS, Home Assistant version, logs) and
      device report
- [x] **Demo for reviewers:** *Try the demo* on the setup screen shows a sample home and
      a 90-second tour of what Home Assistant can show on top of it: a notification, a
      doorbell camera in a corner, another dashboard for a while and a video, each with a
      caption. Back opens its menu: the sample dashboards, the tour again, or the end of the
      demo. Store reviewers can't test without a server, and Google reviews beta builds too.
      It's built into the app rather than on a demo Home Assistant, so there's no server to
      keep running; in 11 languages, and checked by `tools/e2e/run.py`.
- [ ] **Phones, tablets and Chromebooks.** The same Android app, made for touch: the menu
      opens by touch, setup and the menu work in portrait, and Home Assistant gets battery
      and charging sensors for wall-mounted tablets. Google Play builds install on phones,
      tablets and Chromebooks as well as TVs. Checked with `tools/e2e/run.py` on phone and
      tablet emulators, and by hand on a real phone, tablet and Chromebook. Done: touch,
      portrait layouts, wording, battery and charging sensors, Play builds for every form
      factor, cards, the menu and the now-playing bar on 360 dp phones, and phone and tablet
      emulators passing every check. Still to do: a real phone, tablet and Chromebook.
- [x] Google Play beta: 12 or more testers on Google TV, Android phones, tablets or
      Chromebooks who stay in for 14 days, which Google requires before an app can go
      public
- [ ] P1 bugs fixed within 48 hours; a beta build every week
- [x] Device compatibility table on the website, filled from tester reports (its footer asks
      for device reports)
- [x] **Notification levels**: a notice is a card; a warning adds a
      short tone (chime, ding or beep) while whatever plays carries on; an alert pauses it, such
      as a film in Plex, and sounds a stronger tone (alarm, siren or bell). Each TV's settings
      in Home Assistant pick its tones, and a notification can name another. The Android and
      Linux apps make the tones themselves; for rendered screens the renderer plays them into
      the stream
- [x] **Cameras over other apps** (asked for by testers): a camera
      or video in picture-in-picture stays in a corner over the app in front, such as a film
      in Plex, muted and without taking the remote, instead of bringing PleatView to the
      front. A TV that can't decode a second video shows the camera's picture stream instead
- [x] One-press pairing: approve Home Assistant on the TV with OK, instead of typing the PIN
      (Android and Linux apps; Home Assistant asks the TV first and falls back to the PIN)
- [x] **Page steps** on every screen: after a page loads, clicks on a button's text or a CSS
      selector clear cookie banners and pop-ups, then drags and scrolls
      ([page steps](docs/page-steps.md))
- [x] Sign-ins for dashboards behind a login form or a password prompt: entered from a phone
      code, saved encrypted on the TV only, used again by themselves
- [x] **In Home Assistant's Marketplace.** Home Assistant 2026.11 builds HACS in as
      *Settings → Marketplace*, which lists the HACS default repositories. PleatView is in
      the HACS default list ([hacs/default#12905](https://github.com/hacs/default/pull/12905)),
      so Home Assistant 2026.11 lists it and installs it without a GitHub account

**Exit:** ≥12 testers active for 14 days, no open P1 bugs, the five most-reported issues
fixed, v1.2.0 released.

## M3 — Google Play and Amazon Appstore

*Mon 7 Dec 2026 → Fri 15 Jan 2027* (reviews and holidays included). Install from the
store on Google TV and Fire TV.

- [x] Store listings with screenshots, graphics and a description, on Google Play (TVs,
      phones, tablets and Chromebooks) and the Amazon Appstore
- [ ] Releases go to Google Play automatically from the release workflow
- [ ] Checked against Google's TV app quality guidelines
- [x] Public on Google Play, at
      https://play.google.com/store/apps/details?id=com.hustlesman.pleatview
- [ ] On Google Play in the European Economic Area and the United Kingdom too
- [x] On the Amazon Appstore for Fire TV and Fire tablets (Fire OS devices only): live, at
      https://www.amazon.com.au/dp/B0HR2T6VWM
- [ ] **In cars, with Amazon Automotive (Fire TV for Auto):** the rear-seat screens of the
      Stellantis (Jeep) Wagoneer and Grand Wagoneer (AFTLFT962X3) and the BMW 7 Series
      Theatre Screen (AFTLBT962E2) install from the Amazon Appstore too, so the submission
      targets them. Today Home Assistant has to reach the screen on the home network, so a car
      pairs and takes commands only on the home Wi-Fi; on the road it needs protocol v2 (M4),
      where the app connects out to Home Assistant. Check the BMW's very wide screen, and touch
      on both
- [ ] **Encrypted connections at home.** Today Home Assistant, the TV and the phone page talk
      plain HTTP on the local network ([SECURITY.md](SECURITY.md)). The TV makes its own
      certificate, and Home Assistant pins it when pairing, so the tokens travel encrypted.
      The phone page gets the same protection without a browser warning, or a reason why it
      can't. Home Assistant's token is also stored encrypted on the TV, like sign-ins

**Exit:** PleatView installs from Google Play on Google TV and from the Amazon Appstore on
Fire TV, and both links are on the website and in the README.

## M4 — Web player

*Mon 14 Dec 2026 → Fri 29 Jan 2027* (starts once M3 is submitted). One client for any TV
browser engine, and the base for the LG and Samsung apps.

LG and Samsung apps are web apps and can't run a server, so the TV has to connect to
Home Assistant instead of the other way round.

- [ ] **Protocol v2:** players connect out to Home Assistant's websocket. A player pairs
      by showing a code that you approve in Home Assistant. Same commands and state as
      v1, documented in `docs/protocol.md`.
- [ ] Integration: players appear as devices with the same `media_player` and `notify`
      entities and services; tests cover v2
- [ ] **Web player served by the integration** at `/pleatview/player`. Because it's on
      the same address as Home Assistant, dashboards and sign-in work without loosening
      Home Assistant's security headers. It handles kiosk mode, zoom, video
      (`<video>` with hls.js), camera images, notifications, standby, and reloads on
      stalls.
- [ ] Checked in Chrome, Firefox, Safari (including an iPad and an iPhone, added to the
      home screen) and a Raspberry Pi kiosk, plus a first run in
      the LG and Samsung TV browsers. Set the minimum webOS and Tizen versions (2021+
      models expected). A first look on a 2024 Samsung (Tizen 9, Chrome 120
      engine): Home Assistant dashboards work in its browser (connected in 2 s, all cards
      within 20 s, no errors), and it plays H.264, HEVC, VP9 and AV1. Home Assistant
      serves it the older ES5 build, because the browser calls itself "SamsungBrowser/8.0"
- [ ] The Android app stays on protocol v1 (moving it is in the parking lot)

**Exit:** the web player passes the test plan, minus native-only items, in a Chromium
kiosk. v1.4.0 is released.

## M5 — LG and Samsung apps

*Mon 1 Feb → Fri 5 Mar 2027.* Store apps that wrap the web player.

- [ ] Shared TV wrapper: first-run screen (enter the Home Assistant address with the
      remote, show the pairing code), opens the player full screen, Back and Exit
      behaviour per each store's rules, offline screen
- [ ] **The built-in demo in the TV apps** (as on Android): store testers have no Home
      Assistant, and Samsung asks how to test an app that needs one. *Try the demo* on the
      first-run screen opens the sample home and its tour
- [ ] **LG webOS:** `.ipk` built with the webOS CLI, screen kept awake, tested in
      Developer Mode on a 2021+ LG TV, submitted to the LG Content Store
- [ ] **Samsung Tizen:** `.wgt` built with the Tizen CLI and Samsung certificates, remote
      keys registered, screensaver disabled while showing a dashboard, tested on a 2021+
      Samsung TV (Samsung Remote Test Lab for early checks), submitted to Samsung TV
      Apps
- [ ] OLED burn-in protection: optional pixel shift, plus guidance in the docs

**Exit:** both apps pass the vendors' pre-submission checklists on real TVs and are
submitted.

## M6 — On every store

*Mon 8 Mar → Fri 2 Apr 2027.* Everything listed, documented and supportable.

- [ ] LG and Samsung approvals, with review feedback fixed
- [x] Add the manifest category `media_entertainment.tv_streaming` once hassfest's
      published image accepts it
- [ ] 30-day soak on one Android reference device, one LG TV and one Samsung TV
- [ ] Website: install guide per platform, automation cookbook, troubleshooting,
      compatibility matrix
- [ ] Support policy: Home Assistant versions supported (minimum version plus the last
      three monthly releases), OS versions supported, and a release within a week of
      each Home Assistant release when needed

**Exit:** the release is published on every channel and announced.

## M7 — iPhone and iPad app

*Mon 5 Apr → Fri 14 May 2027* (first estimate; may start earlier while M6 only waits on
reviews). Until then, iPhones and iPads use the web player in Safari (M4).

- [ ] Native app that wraps the web player, like the LG and Samsung apps: finds Home
      Assistant on the network, shows the pairing code, keeps the screen awake while a
      dashboard shows, and works with Guided Access for wall-mounted iPads
- [ ] Built and signed by GitHub Actions on macOS runners; TestFlight beta
- [ ] Submitted to the App Store

**Exit:** PleatView installs from the App Store on iPhone and iPad, and the link is on the
website and in the README.

## V1 — VR headsets

*To be scheduled, after the 1.0.19 release.* Standalone headsets (Meta Quest and other
Android-based ones such as Pico) as PleatView screens, managed from Home Assistant and from
other controllers like any screen. Two uses drive it: parents keeping an eye on what their
children do in a headset, and organisations that use headsets for training or work.

- [ ] The Android app as a panel in the headset: dashboards, notifications and media from Home
      Assistant, with the headset's own controls; discovered, paired and updated like any screen
- [ ] **What it shows:** pictures of the headset's view at the interval its controller sets.
      Android asks the wearer before an app may capture the screen, and a headset shows that it's
      being captured while it is; PleatView never captures without either. No sound is recorded
- [ ] **A day at a glance:** the controller keeps the day's pictures and makes them into a
      timelapse video to watch or download, kept as long as it's told. The same works for any
      screen and for cameras and live streams, which need nothing new in the apps
- [ ] **What's in use:** which app is in front and for how long (Android's usage access, which the
      wearer allows), battery, temperature, and whether the headset is being worn
- [ ] Remote actions as on other screens (upkeep): restart the app, checks
- [ ] Off until it's switched on for a headset; the wearer is told on the headset itself that it's
      looked after, and by whom. At work, only where it's lawful and people are told; with
      children, as the family decides

**Exit:** a headset paired with Home Assistant shows a dashboard and plays media, and its
controller shows its pictures, a day's timelapse and what was in use, with the wearer told
throughout.

## Platforms

| Platform | How | Store | When |
| --- | --- | --- | --- |
| Google TV / Android TV | Native app | Google Play | Yes (M3) |
| Fire TV on Fire OS | Same native app | Amazon Appstore | Yes (M3) |
| Android phones, tablets and Chromebooks | Same native app | Google Play | Yes (beta in M2, public in M3) |
| Fire tablets | Same native app | Amazon Appstore | Yes (M3) |
| Linux: Ubuntu mini PCs, Raspberry Pi 4 and 5 | Electron app, same integration | `.deb` on GitHub, then an APT repository | Beta in L1 |
| Linux: Raspberry Pi Zero 2 W and other small boards | Light client that plays dashboards rendered on Home Assistant | `.deb` on GitHub | L1 |
| iPhone and iPad | Web player in Safari, then a native app that wraps it | App Store | Web player (M4); app in M7 |
| VR headsets (Meta Quest, Pico) | The Android app as a panel in the headset | Meta Horizon Store, Pico Store, or a download | V1 |
| LG webOS (2021+) | Web player in a webOS app | LG Content Store | Yes (M5) |
| Samsung Tizen (2021+) | Web player in a Tizen app | Samsung TV Apps | Yes (M5) |
| Browsers and kiosks | Web player served by Home Assistant | — | Yes (M4) |
| Amazon Echo Show 8 | Web player in the built-in Silk browser, opened by an Alexa routine or skill. Echo devices can't install apps, and the 2025 model runs Vega OS instead of Fire OS | — | After M6 |
| Google Nest Hub | A Google Cast receiver that loads the web player; Home Assistant casts it, and casts it again when the hub drops it | Google Cast (registered receiver) | After M6 |
| Fire TV on Vega OS, Hisense VIDAA, Philips/Titan OS, Xbox, Google Cast | Web player wrappers | Various | After M6 |
| Roku, Apple TV | No web engine for apps, so dashboards are impossible. Home Assistant's own integrations already cast media to them. | — | Not planned |

## Risks

| Risk | Mitigation |
| --- | --- |
| Google Play rejects the background service or the TV app review fails | Choose the service type in M1, prepare the declaration video, and if needed only run the control server while the app is visible on the Play build |
| A Home Assistant frontend release breaks kiosk mode or sign-in (monthly releases) | Scripted end-to-end test (M1) run against each Home Assistant beta; a fix release within a week |
| Store reviewers can't test without a Home Assistant server | A demo built into the app: a sample home and a tour of what Home Assistant can send (done in M2) |
| LG or Samsung store approval takes too long | Meanwhile, the web player works in their TV browsers and sideloading is documented |
| OLED burn-in on displays that stay on 24/7 | Pixel shift option, dark themes, night standby, guidance in the docs |
| TV screensavers or energy-saving modes override keep-awake on webOS and Tizen | Use the platforms' keep-awake APIs in M5 and document the TV settings |
| A Samsung TV's browser plays one video at a time (on a 2024 model on Tizen 9, of four muted YouTube players only one started). A camera next to a playing video, or a wall of streams, may not work there | Check how many videos a Tizen app can play in M5; until then the web player shows one video at a time on Samsung TVs and says so |
| Apple rejects an app that mostly shows web pages (App Store guideline 4.2) | Native features beyond the page (discovery, pairing, keep-awake, Guided Access); meanwhile the web player works in Safari |
| Smart displays close the page after a while: the Nest Hub stops a cast after about 10 minutes, and an Echo Show can go back to its home screen | The integration opens or casts the player again when it stops; checked on each device before it's listed |
| Remote management opens screens to more than the home network | Screens only connect out, each with its own key, and S1's baseline comes before remote management ships |
| One developer, many platforms | The rules above: one milestone at a time, a fixed scope, and the parking lot |

## Parking lot

Ideas we'll consider after M6, or between milestones if there's slack:

- Update prompts for GitHub installs (store installs update by themselves)
- Move the Android app to protocol v2, so there's a single protocol
- TV remote buttons as Home Assistant events for automations
- Assist (voice) on the TV
- Dashboard schedules (for example, a calendar in the morning and energy in the evening)
- Several Home Assistant servers on one TV
- Run the end-to-end test in CI every week against the Home Assistant beta (GitHub runners have KVM)
- A Downloader short code for `pleatview.hustlesman.com/apk` (digits instead of a URL on Fire TV)
- Remote-control browsing on rendered dashboards (the keys sent on to the renderer)
- Prebuilt renderer images, so the renderer app needn't build on each machine
