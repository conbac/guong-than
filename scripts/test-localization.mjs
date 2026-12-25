import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'));

function compareShape(left, right, path = '$') {
  assert.equal(Array.isArray(left), Array.isArray(right), path + ': array/object mismatch');
  if (Array.isArray(left)) {
    assert.equal(left.length, right.length, path + ': translated arrays must keep matching record counts');
    left.forEach((value, index) => compareShape(value, right[index], path + '[' + index + ']'));
    return;
  }
  if (left && typeof left === 'object') {
    assert.deepEqual(
      Object.keys(left).sort(),
      Object.keys(right || {}).sort(),
      path + ': VI/EN keys must match'
    );
    for (const key of Object.keys(left)) compareShape(left[key], right[key], path + '.' + key);
    return;
  }
  assert.equal(typeof left, typeof right, path + ': value types must match');
  if (typeof left === 'string') {
    assert.ok(left.trim().length > 0, path + ': translation must not be empty');
    assert.ok(right.trim().length > 0, path + ': English/Vietnamese counterpart must not be empty');
  }
}

const viLocale = readJson('locales/vi.json');
const enLocale = readJson('locales/en.json');
const viContent = readJson('content/vi.json');
const enContent = readJson('content/en.json');

assert.deepEqual(Object.keys(viLocale).sort(), Object.keys(enLocale).sort(),
  'Vietnamese and English interface dictionaries must have identical keys');
for (const [key, value] of Object.entries(viLocale)) {
  assert.equal(typeof value, 'string', 'VI locale value must be text: ' + key);
  assert.ok(value.trim(), 'VI locale value must not be empty: ' + key);
  assert.equal(typeof enLocale[key], 'string', 'EN locale value must be text: ' + key);
  assert.ok(enLocale[key].trim(), 'EN locale value must not be empty: ' + key);
}

assert.equal(viContent.locale, 'vi');
assert.equal(enContent.locale, 'en');
compareShape(viContent, enContent, 'content');
assert.equal(Object.keys(viContent.traits).length, 14, 'Expected 14 shared facial-feature trait groups');
assert.equal(viContent.open && Object.keys(viContent.open).length, 7, 'Expected 7 Five-Form face descriptions');
assert.equal(viContent.combos.length, 7, 'Expected 7 combined-feature readings');
assert.equal(Object.keys(viContent.close).length, 6, 'Expected 6 topic closing groups including the general fallback');
assert.equal(viContent.lessons.length, 14, 'Expected 14 short lessons');
assert.ok(viContent.phrases.featureTopics && enContent.phrases.featureTopics,
  'Both reading banks must include feature-topic interpretations');
assert.ok(viContent.phrases.featureIntentTemplates.detail && enContent.phrases.featureIntentTemplates.detail,
  'Both reading banks must include deeper follow-up interpretation templates');
assert.ok(viContent.traitDepth && enContent.traitDepth, 'Both reading banks must include deep trait profiles');
for (const [group, values] of Object.entries(viContent.traits)) {
  assert.deepEqual(Object.keys(viContent.traitDepth[group] || {}).sort(), Object.keys(values).sort(),
    'Every detected trait value must have a matching depth profile: ' + group);
  for (const [value, profile] of Object.entries(viContent.traitDepth[group])) {
    assert.ok(profile.strength?.trim(), 'Trait strength must be present: ' + group + '.' + value);
    assert.ok(profile.watchout?.trim(), 'Trait caution must be present: ' + group + '.' + value);
  }
}
assert.equal(Object.values(viContent.traitDepth).reduce((n, group) => n + Object.keys(group).length, 0), 43,
  'Expected 43 detailed trait profiles');


const html = readFileSync(resolve(root, 'index.html'), 'utf8');
assert.match(html, /locales\/i18n\.js/, 'The localization helper must be loaded by the app');
assert.match(html, /i18n\.getSavedLocale\(\)/, 'The saved language must be restored at startup');
assert.match(html, /content\/['"] \+ selectedLocale \+ ['"]\.json/, 'The selected language must load its own reading bank');
assert.match(html, /function currentSpeechLocale\(\)/, 'Speech output must follow the selected language');
assert.match(html, /function pickVoice\(\)/, 'Speech output must select a matching-language voice');
assert.match(html, /let nativeRecognitionActive = false/, 'Native Android recognition activity must be tracked');
assert.match(html, /const requestedLocale = currentSpeechLocale\(\)/, 'Native recognition must capture its requested locale');
assert.match(html, /currentSpeechLocale\(\) !== requestedLocale/, 'Late native results must be ignored after a locale switch');
assert.match(html, /NativeSpeechRecognition\.stop\(\)/, 'Changing locale must stop an active native Android recognition session');



assert.ok(viContent.combinationProfiles && enContent.combinationProfiles,
  'Both reading banks must include multi-feature combination profiles');
assert.deepEqual(Object.keys(viContent.combinationProfiles).sort(), Object.keys(enContent.combinationProfiles).sort(),
  'VI/EN combination topic groups must match');
let combinationCount = 0;
for (const [topic, rules] of Object.entries(viContent.combinationProfiles)) {
  assert.ok(Array.isArray(rules) && rules.length > 0, 'Combination rules must be a non-empty list: ' + topic);
  assert.equal(rules.length, enContent.combinationProfiles[topic].length, 'VI/EN combination rule counts must match: ' + topic);
  rules.forEach((rule, index) => {
    const english = enContent.combinationProfiles[topic][index];
    assert.deepEqual(rule.keys, english.keys, 'Combination keys must match VI/EN: ' + topic + '.' + index);
    assert.deepEqual(Object.keys(rule.when).sort(), rule.keys.slice().sort(), 'Every combination key needs a value condition: ' + topic + '.' + index);
    assert.ok(rule.keys.length >= 2, 'A combination must contain at least two distinct features');
    for (const key of rule.keys) {
      assert.ok(rule.when[key].length > 0, 'Combination value condition cannot be empty');
      assert.ok(viContent.traits[key], 'Combination must use a known facial feature: ' + key);
      rule.when[key].forEach(value => assert.ok(viContent.traits[key][value], 'Unknown trait value: ' + key + '.' + value));
    }
    assert.ok(rule.text.trim() && english.text.trim(), 'Both language interpretations must be present');
    combinationCount++;
  });
}
assert.equal(combinationCount, 14, 'Expected 9 pair and 5 three-feature combination rules');

console.log('Passed bilingual QA: ' + Object.keys(viLocale).length +
  ' interface strings, matching VI/EN content schema, 14 feature groups, 7 face forms, ' +
  '7 combined readings, 6 topic closing groups, 14 lessons, saved-language startup and locale-aware voice.');

// This suite guards the bilingual release contract on every development-branch push.
