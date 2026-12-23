# MIRRORA AI Face Reading Intelligence

## Current milestone: 0.1.0

This folder contains the first, on-device intelligence layer for MIRRORA. It is intentionally deterministic and does not call a cloud model yet.

### Current pipeline

1. **Question analysis** — classifies the user's intent (assessment, pros/cons, future, meaning, advice), language, and tone.
2. **Sensitive-topic routing** — flags crisis, health, and high-stakes financial questions for safer handling.
3. **Evidence ranking** — ranks only observations already measured by the face-landmark pipeline. Evidence for a different facial feature is rejected.
4. **Bilingual answer framing** — selects Vietnamese or English openings based on intent and uses a gentler opening when the question contains distress cues.
5. **Quality review** — flags missing feature references, excessive length, generic filler, and overconfident predictions.
6. **Model instruction builder** — prepares a constrained instruction and evidence payload for a future generative model.

### Privacy and architecture boundary

- This module does not upload camera frames, face landmarks, or questions.
- It contains no provider API key.
- A production generative model must be called through a secure server-side proxy. Never place a provider secret in the Android APK or browser JavaScript.
- The model must receive only the minimum necessary text and structured evidence, not the raw camera stream or face image.
- If the AI service is unavailable, the current local knowledge-bank reading path remains available.

### Important limitation

Version 0.1.0 is an AI-assisted question/evidence orchestration layer, not yet a connected large language model. It improves routing, evidence selection, tone, and review. A later milestone can add a server-side model adapter after the provider, privacy notice, cost controls, and fallback behavior are selected.

### Test coverage

`npm test` runs three automated suites:

- Feature routing: 17 baseline routes, 17 additional full-feature routes, and topic/feature separation checks.
- AI orchestration: bilingual intent classification, emotional tone, safe-response routing for health/financial/crisis topics, strict feature evidence matching, and answer-quality checks.
- Knowledge-bank integrity: all 14 facial feature labels, 7 topic templates, and 6 intent templates in both Vietnamese and English.

### Run checks

```bash
npm test
npm run build:web
```
