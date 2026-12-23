import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = locale => JSON.parse(readFileSync(new URL('../content/' + locale + '.json', import.meta.url), 'utf8'));
const requiredFeatures = [
  'eyeTail','eyeSpacing','eyeOpen','eye','brow','glabella','noseWing',
  'noseBridge','nose','lips','mouth','chinJaw','forehead','faceShape'
];
const requiredTopics = ['tinh','nghiep','tai','binh','nay','hau','chung'];
const requiredIntents = ['pros_cons','assessment','future','meaning','advice','direct_answer'];

for (const locale of ['vi','en']) {
  const bank = load(locale);
  assert.equal(bank.locale, locale, locale + ' locale marker');
  for (const id of requiredFeatures) {
    assert.ok(bank.featureNames?.[id]?.trim(), locale + ' missing feature name: ' + id);
  }
  for (const topic of requiredTopics) {
    const template = bank.phrases?.featureTopics?.[topic];
    assert.ok(template?.includes('{feature}') && template.includes('{meaning}'), locale + ' missing topic template: ' + topic);
  }
  for (const intent of requiredIntents) {
    const template = bank.phrases?.aiIntentLead?.[intent];
    assert.ok(template?.includes('{feature}') && template.includes('{observations}'), locale + ' missing intent template: ' + intent);
  }
  assert.ok(bank.phrases?.aiToneGentle?.trim(), locale + ' missing gentle tone');
  for (const key of ['health','financialDecision','crisis']) {
    assert.ok(bank.phrases?.aiSafeResponses?.[key]?.trim(), locale + ' missing safe response: ' + key);
  }
}
console.log('Passed bilingual content-bank coverage: 14 features, 7 topics, 6 intents, and gentle-tone templates in VI/EN.');
