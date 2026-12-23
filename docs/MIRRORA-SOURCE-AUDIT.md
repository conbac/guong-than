# MIRRORA — Source Audit v1

Audit branch: `mirrora-international`
Baseline source: `index.html` (100,246 bytes in GitHub Contents API; 1,707 lines in the fetched UTF-8 source)
Baseline source blob: `41dd8e3a2c0db538d356c4ddd0e1dd5e49c9a4bd`

## 1. Confirmed application structure

- The application is a single-page HTML / CSS / JavaScript app centered on the root `index.html`.
- The file contains one main stylesheet and two script blocks: an early splash-screen script and the main JavaScript module.
- No Vite config or front-end framework is present in the inspected root paths.
- The HTML declares `lang="vi"`; document title, meta description, Open Graph text, visible controls, prompts, hints, camera errors, share-card content and readings are Vietnamese literals.
- Main interaction elements include intro, camera mirror, question input, topic chips, speech controls, retry, reading output and share-card modal.
- Main JavaScript functions include camera startup / teardown, MediaPipe loading, landmark processing, face classification, feature-question detection, reading generation, text typing, speech synthesis, spotlight rendering and share-card rendering.

## 2. Functional areas to protect

The first localization pass must not modify these modules:

- Camera permission, `getUserMedia`, stream lifecycle and video readiness.
- MediaPipe FaceMesh loading and initialization.
- Landmark geometry, confidence estimation and feature classification.
- Face-lost / face-returned handling and reading progress continuation.
- Spotlight target geometry, sparkles and geometry overlay.
- Existing Vietnamese reading selection and question interpretation.
- Existing share-card drawing and download/share behavior.

The language layer should initially be additive and isolated from these functions.

## 3. Current localization blockers

1. User-visible Vietnamese text is embedded directly in HTML markup and JavaScript.
2. Topic chip labels and their `data-q` question payloads are Vietnamese.
3. Reading content is embedded in JavaScript data structures and generated sentence templates.
4. Camera / face status hints and error messages are hard-coded in Vietnamese.
5. Speech synthesis currently prefers a Vietnamese voice and reports a Vietnamese-specific unsupported-voice message.
6. The page metadata and document language are hard-coded to Vietnamese.
7. Speech recognition, if supported by the current runtime, must be audited separately before being presented as bilingual; do not assume browser recognition follows the selected UI locale.

## 4. Camera and model dependencies

- Camera frames are processed in-browser using `navigator.mediaDevices.getUserMedia`.
- MediaPipe FaceMesh is dynamically loaded from a pinned jsDelivr CDN URL; WASM / model assets are resolved from the same versioned base URL.
- This is a runtime network dependency. The language implementation must not add a dependency to the camera / detection startup path.
- The current UI states that face processing happens on the device and photos are not uploaded. Keep this statement accurate and consistent with actual data flows.

## 5. Android build pipeline findings

- Capacitor Android / Core / CLI use version range 6.2.x.
- Current `capacitor.config.json` has app ID `com.conbac.thanguong`, app name `Thần Gương`, webDir `www`, and a branded splash configuration.
- Current `package.json` build script copies root `index.html` and the Vietnamese splash PNG into `www/`; it does not copy localization or reading-content assets yet.
- GitHub Actions workflow: `.github/workflows/android-apk.yml`.
- The workflow currently listens for pushes to `main`, `android-apk`, and `android-branding`, but not `mirrora-international`.
- The workflow generates the Android project and builds a debug APK. Its current artifact name is Gương Thần-specific.
- The current Android application ID must not be reused for a separately installable MIRRORA test APK if users need both apps installed simultaneously. A separate package-ID decision is required before that step.

## 6. Recommended low-risk implementation sequence

### Step A — localization foundation
- Add `locales/vi.json`, `locales/en.json` and a dependency-free `locales/i18n.js`.
- Keep the default locale as Vietnamese.
- Implement locale selection and fallback without changing the face-detection or reading algorithms.
- Add safe DOM text replacement; do not interpolate untrusted translation strings into `innerHTML`.
- Update `build:web` to copy `locales/` and later `content/` into `www/`.

### Step B — interface localization
- Localize title / metadata, intro, buttons, topic chips, question placeholder, camera hints, errors, modal controls and share-card labels.
- Preserve Vietnamese copy exactly in the Vietnamese dictionary before changing the markup.
- Use stable question intent keys rather than passing translated natural-language questions into topic detection.

### Step C — reading content separation
- Move Vietnamese reading records and templates into a structured `content/vi/` data file without changing their text or selection logic.
- Add an independently authored English bank under `content/en/`.
- Keep stable record IDs so both languages can share feature geometry and selection logic.
- Review English wording for natural tone; do not machine-translate at runtime.

### Step D — voice
- Select a voice using the active locale (`vi-VN` / `en-US` or best available matching locale).
- Never speak Vietnamese while English is selected without an explicit fallback notice.
- Treat speech recognition as a separate capability and test device/browser support.

### Step E — regression and Android build
- Verify camera start, landmark tracking, face reacquisition, reading continuation, spotlight, geometry overlay, reading selection, text scroll, TTS, sharing and locale switching.
- Decide whether the MIRRORA test APK needs a separate application ID and launcher label before enabling its Android build workflow.
- Build only from `mirrora-international`; do not merge into the stable branch automatically.

## 7. Localization scaffold and first UI integration

The following files are committed on `mirrora-international`:

- `locales/vi.json` — 52 initial Vietnamese interface strings.
- `locales/en.json` — 52 corresponding independently authored English strings.
- `locales/i18n.js` — dependency-free locale loader, Vietnamese fallback, saved-locale helper and safe `textContent` / attribute bindings.

First UI integration is now committed:

- `index.html` loads the localization helper and provides VI / EN selectors on both the intro and mirror screens.
- The saved locale is restored on startup; Vietnamese remains the default.
- Intro copy, primary controls, topic-chip labels, question placeholder, tooltips and share-modal controls use translation keys.
- Switching language updates the visible static interface and document language without calling camera startup or resetting the current camera stream / reading state.
- Topic chips retain their original Vietnamese `data-q` payloads so the existing topic classifier is not changed.
- `package.json` now copies the `locales/` directory into `www/locales/` during `build:web`, alongside the existing splash image.

Validation completed from the committed source:

- Both locale JSON files parse and retain matching 52-key dictionaries.
- Integration checks confirm the helper is loaded, both selectors exist, saved-locale initialization is present, topic question payloads are preserved, and the build script copies locale assets.
- No face-detection, camera lifecycle, landmark, reading-generation or face-reacquisition code was intentionally changed.
- A live browser / GitHub Pages / Android runtime test has **not** yet been performed.

## 8. Phase 1 and Phase 2 implementation status

### Phase 1 — Dynamic interface and camera localization

- VI / EN selectors are present on the intro and mirror screens.
- The selected locale is persisted; Vietnamese remains the default.
- Intro copy, primary controls, topic shortcuts, question placeholder, tooltips, share-modal controls and page metadata are translated.
- Camera startup, permission, connection, face-found / face-lost / face-returned, positioning guidance, camera errors, voice-status hints and scan-state messages now use locale dictionary keys.
- The build script copies both `locales/` and `content/` into the Capacitor web output.
- If the English content file cannot be loaded, the app falls back to Vietnamese rather than showing an English interface with Vietnamese-generated readings.

### Phase 2 — English interpretation bank

- Added `content/vi.json`, extracted from the original Vietnamese interpretation structures without changing their wording, and `content/en.json`, an independently authored English content bank.
- It includes 7 Five-Form face descriptions, 14 feature groups with their interpretation variants, 7 combined-feature readings, 5 topic-specific closing collections, 14 short lessons, topic labels / prompts, and templates for feature-specific and general readings.
- English topic shortcuts use English prompts; English feature questions are recognized by English terms and routed to the same existing geometric feature IDs.
- English topic detection includes love, career, wealth, peace and today terms; English health / crisis terms are also recognized by the existing safety routing.
- Both languages now use separate JSON content banks. The Vietnamese file was extracted from the original source structures; stable feature IDs, tags, focus targets and selection predicates remain in the application code.
- The active language selects the matching interpretation data. The camera geometry, confidence thresholds, feature IDs and face-detection pipeline remain shared.

### Validation performed

- All three inline JavaScript blocks pass syntax compilation checks.
- Vietnamese and English interface dictionaries both parse and contain matching 83-key sets.
- Both content JSON files parse and share the same core schema: 14 feature groups, 7 face-shape descriptions, 7 combined-feature readings, 5 topic shortcuts, and localized reading templates.
- The web build script includes both locale and content directories.
- Source-level checks confirm that the English bank is loaded only when EN is selected and that an unavailable English bank falls back to Vietnamese.
- A real browser, GitHub Pages, camera, speech or Android runtime regression test has **not** yet been performed.

## 9. Remaining localization work and release gate

This is the first **interface** localization pass, not a complete English experience. Still Vietnamese-only:

- Camera status hints and error messages generated dynamically by JavaScript.
- Face-reading content and the generated spoken reading.
- Speech recognition language (`vi-VN`) and voice selection / TTS behavior.
- Share-card canvas text and some page metadata.

Next work should localize dynamic camera messages, then create a separate English reading-content bank and locale-aware voice handling without changing the shared face geometry / detection pipeline. Test both locales in a real browser before enabling Android builds.

The current Capacitor application ID remains `com.conbac.thanguong`; do not use it for a separately installable MIRRORA APK. Decide a distinct MIRRORA package ID and launcher identity first. Keep all work on `mirrora-international`; do not merge to the stable Vietnamese branch without explicit approval.
