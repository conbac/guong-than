# Thần Gương – Android APK

This branch packages the existing web app in `index.html` with Capacitor 6.

## Build

A GitHub Actions workflow builds a debug APK and publishes it as a downloadable workflow artifact. The APK is for direct installation/testing, not yet a Play Store release.

## App identity

- App name: Thần Gương
- Android application ID: `com.conbac.thanguong`
- Web entry: `index.html`
- Camera/face landmark runtime currently references the pinned CDN assets used by the web version; an internet connection is required for those remote assets.

## Important

The first APK is a technical test build. Camera permission, live face tracking, voice, and region-specific readings must be tested on a real Android phone before treating it as release-ready.
