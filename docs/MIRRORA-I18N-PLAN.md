# MIRRORA — Internationalization Plan

## Objective

Develop English alongside Vietnamese on the isolated `mirrora-international` branch while preserving the current Vietnamese application and the public `main` website.

## Non-negotiable safeguards

- Do not commit internationalization changes to `main`, `android-branding` or the live website.
- Keep the existing Android application ID `com.conbac.thanguong` unchanged during the first parallel prototype unless a separate package-identity decision is made.
- Do not change face detection, landmark geometry, camera lifecycle, spotlight behavior, reading-resume behavior or the current Vietnamese interpretation bank as part of the first localization pass.
- Keep a clean baseline and compare each change against `android-branding`.

## Confirmed repository architecture (initial audit)

- The application is a static single-page web app whose primary entry point is the root `index.html` (it currently declares `lang=\"vi\"`).
- `package.json` has a small `build:web` script that copies `index.html` and `branding/than-guong-splash-1080x1920.png` into `www/`; there is no Vite configuration in the inspected root paths.
- The project uses Capacitor Android / Core / CLI 6.2.x and the Capacitor Splash Screen plugin.
- `capacitor.config.json` currently names the app `Thần Gương` and uses application ID `com.conbac.thanguong`.
- The existing package ID and Vietnamese splash are to remain unchanged during the first localization prototype. Any future MIRRORA-specific package ID is a separate release decision.

## Phase 0 — Repository audit (before runtime edits)

1. Complete the inventory of inline scripts, styles, assets, Capacitor configuration and GitHub Actions workflows on this branch.
2. Identify all user-visible strings, spoken phrases, reading content, accessibility labels and store metadata.
3. Record current build commands and confirm which workflow produces the Android APK.
4. Verify the current splash-screen assets and preserve them unless explicitly replaced by an approved MIRRORA asset.
5. Add a baseline test checklist for camera permission, face reacquisition, reading continuation, controls, speech and APK build.

No runtime source files should be refactored until this audit is complete.

## Phase 1 — Localization foundation

Because the inspected app is a static HTML / JavaScript application, avoid introducing a framework or bundler solely for localization. Recommended structure:

- `locales/vi.json` — Vietnamese interface strings.
- `locales/en.json` — English interface strings.
- `locales/i18n.js` — a small locale resolver and safe text-rendering helper, loaded by `index.html`.
- Update `build:web` on this branch to copy the `locales/` directory into `www/locales/`; verify that the production Android WebView can load the JSON files from the packaged `www` directory.
- Keep the resolver dependency-free, with supported locales `vi` and `en`.
- Default locale: Vietnamese for existing users and installations.
- First-run language choice: Vietnamese / English.
- In-app language selector in Settings.
- Fallback: Vietnamese for a missing translation; never show raw translation keys.
- Persist the selected locale using the app's existing storage convention.

Keep interface strings separate from interpretation content and voice configuration.

## Phase 2 — Interpretation content

Create separate, reviewed content banks for each language. Do not machine-translate the Vietnamese bank at runtime.

Each interpretation record should have a stable key and structured fields such as:

- feature / facial region
- question intent
- concise main interpretation
- positive aspect
- point to watch
- optional follow-up line
- content version

The English bank must preserve the meaning and tone of the Vietnamese interpretation, not its literal sentence structure. Keep the current content principles: specific to the requested feature, direct, concise, varied and framed as folklore-inspired entertainment.

## Phase 3 — Voice and presentation

- Keep Vietnamese Ta–Ngươi wording and the existing Vietnamese voice behavior unchanged.
- Add English voice configuration only after confirming a suitable device/browser voice or bundled TTS option.
- Do not silently fall back to Vietnamese speech when English is selected.
- Localize loading, camera permission, no-face, face-lost / face-returned, error, settings and sharing states.
- Test long English labels and Vietnamese diacritics on small Android screens.

## Phase 4 — Verification

Run the same regression checklist on both locales:

1. Camera permission and camera startup.
2. Stable face tracking and landmark overlay.
3. Face leaves frame and returns; reading resumes instead of restarting.
4. Spotlight and geometry controls.
5. Reading answers the selected feature and question.
6. Text rendering, scrolling and speech.
7. Language switching without losing the current reading state.
8. Offline / failed-network behavior where applicable.
9. Android APK build and install test.

## Phase 5 — Release separation

- Publish MIRRORA test builds from `mirrora-international` only.
- Keep the current Gương Thần website and release line untouched.
- Use a draft pull request for review; do not merge automatically.
- Merge only after explicit approval and successful regression tests.

## First implementation milestone

Complete the repository audit and a small language-selection prototype without changing face detection or the Vietnamese reading experience. The first milestone is considered complete only when the existing Vietnamese baseline still passes and the English interface can be selected and tested independently.


## Phase 1 and 2 implementation note (current milestone)

The first bilingual interface and English reading pass is committed on `mirrora-international`.

- Dynamic camera / detection guidance and permission errors now resolve through VI / EN dictionaries.
- Page metadata is localized.
- English question intent supports common topic terms, English face-feature terms, and English health / crisis routing.
- `content/vi.json` preserves the original Vietnamese interpretation wording, while `content/en.json` provides independently authored English readings; both are copied into the web build.
- Both Vietnamese and English interpretation banks are now stored separately in `content/vi.json` and `content/en.json`; the Vietnamese text was extracted without rewriting it.
- Runtime browser and device tests remain required before calling the bilingual prototype release-ready.
