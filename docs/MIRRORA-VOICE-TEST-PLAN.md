# MIRRORA — Bilingual Voice Test Plan (VI / EN)

**Target branch:** `mirrora-international`  
**Scope:** browser text-to-speech (TTS), microphone speech recognition (ASR), locale switching, and camera/reading regression.  
**Status:** test plan prepared; device/browser execution is pending. Static source checks do not count as device validation.

## Test environment record

For every test run, record:
- Date/time and tester
- Device model and OS version
- Browser name/version
- Selected app language (VI or EN)
- Available system speech voices and their language tags
- Microphone permission state
- Result: Pass / Fail / Blocked, plus a short note

## Test matrix

| Environment | VI | EN | Notes |
|---|---:|---:|---|
| Android phone — Chrome stable | Required | Required | Primary target; check system TTS voice installation and microphone permission |
| Windows 11 — Chrome stable | Required | Required | Check Windows speech voice availability |
| Windows 11 — Edge stable | Recommended | Recommended | Useful Chromium comparison |
| iOS Safari | Later / optional | Later / optional | Not a release gate for the Android-first milestone |

## A. Text-to-speech (TTS)

| ID | Language | Action | Expected result |
|---|---|---|---|
| TTS-01 | VI | Select VI, enable mirror sound, request a reading | Reading is spoken by a Vietnamese voice (`vi-VN` where available); text remains visible |
| TTS-02 | EN | Select EN, enable mirror sound, request a reading | Reading is spoken by an English voice (`en-US` preferred, another English locale acceptable); no Vietnamese voice is selected |
| TTS-03 | VI → EN | Start a reading, then switch language while it is being spoken | Old utterance stops; camera, visible reading, and face-tracking state remain intact |
| TTS-04 | EN → VI | Repeat the language-switch test in reverse | Same behavior; no English utterance continues after switching to VI |
| TTS-05 | VI and EN | Tap Listen again after a new reading | Replays the current reading in the selected language |
| TTS-06 | VI and EN | Disable sound during playback, then enable it | Playback stops immediately when muted; enabling sound follows existing replay behavior |
| TTS-07 | VI and EN | Temporarily remove/disable the matching system voice, then request speech | A localized unsupported-voice hint appears; reading remains available as text; no other-language voice is used |
| TTS-08 | VI and EN | Load page before system voice list is ready | When the browser later publishes its voice list, matching speech can start without refreshing the page |
| TTS-09 | VI and EN | Cause a browser/system speech playback error if reproducible | Localized error hint appears; app remains usable |

## B. Microphone speech recognition (ASR)

| ID | Language | Action | Expected result |
|---|---|---|---|
| ASR-01 | VI | Tap microphone and speak a short Vietnamese question | Recognition is requested with `vi-VN`; recognized text appears and is submitted when final |
| ASR-02 | EN | Tap microphone and speak a short English question | Recognition is requested with `en-US`; recognized text appears and is submitted when final |
| ASR-03 | VI and EN | Deny microphone permission | App does not crash; localized recognition error appears or typed input remains available |
| ASR-04 | VI and EN | Use the app in a browser without SpeechRecognition support | Microphone control is hidden; keyboard question entry still works |
| ASR-05 | VI → EN | Change language, then start microphone recognition | New recognition session uses English; no old Vietnamese recognition session is left active |
| ASR-06 | EN → VI | Change language, then start microphone recognition | New recognition session uses Vietnamese |
| ASR-07 | VI and EN | Speak a supported shortcut topic/question | Question is submitted and produces a reading in the selected language |
| ASR-08 | VI and EN | Trigger no-speech / user-aborted recognition | No disruptive error; microphone active indicator clears |

## C. Locale and reading consistency

| ID | Action | Expected result |
|---|---|---|
| LOC-01 | Choose EN, reload the page | EN interface and EN content bank load |
| LOC-02 | Choose VI, reload the page | VI interface and VI content bank load |
| LOC-03 | In EN, ask about love, career, prosperity, peace, and today | Prompts, interpretation, and closing text are English |
| LOC-04 | In VI, ask the equivalent five topics | Prompts, interpretation, and closing text are Vietnamese and retain Ta–Ngươi voice |
| LOC-05 | Switch locale while a reading is visible | Existing reading is not erased or restarted; next reading uses the new language |
| LOC-06 | Switch locale while camera is active | Camera stream remains active; no permission prompt or camera restart is triggered |

## D. Camera and reading regression

Run in both VI and EN:
1. Start camera and confirm face detection.
2. Tilt head; confirm landmarks/region response remains stable.
3. Move face out of frame; confirm the existing lost-face message.
4. Return face; confirm the reading resumes from the previous progress, not from the beginning.
5. Toggle spotlight and geometry overlay.
6. Ask a question while camera is active; confirm no voice change interrupts detection.
7. Switch language during camera activity and repeat steps 2–4.

**Pass criteria:** no camera restart, no loss of current reading progress, no regression in face reacquisition, and no speech in the wrong language.

## E. Release blockers

Do not mark bilingual voice as release-ready until:
- TTS-01 and TTS-02 pass on the primary Android Chrome device.
- ASR-01 and ASR-02 pass where browser speech recognition is supported; otherwise document the browser limitation and verify keyboard fallback.
- TTS-03 / TTS-04 and LOC-05 / LOC-06 pass.
- Camera regression steps pass in both locales.
- Any unavailable system voice is handled by a localized text-only fallback, never by speaking the wrong language.

## Known platform caveats

- Available TTS voices depend on the operating system and installed speech packs. The app can select a matching installed voice but cannot install one for the user.
- Browser speech recognition support varies. Some implementations may use a browser/provider service and require network access; the app's microphone privacy notice should remain visible.
- The app must not claim a voice is available merely because the browser supports the SpeechSynthesis API; a voice matching the selected language must actually be present.
