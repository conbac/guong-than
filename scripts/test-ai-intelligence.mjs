import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../ai/reading-intelligence.js', import.meta.url), 'utf8');
const sandbox = { window: {} };
runInNewContext(source, sandbox);
const ai = sandbox.window.MIRRORA_AI;
assert.equal(ai.version, '0.1.0');

const wealth = ai.analyzeQuestion({question:'Mũi của ta tốt hay xấu về tài lộc?', featureId:'nose', topic:'tai', locale:'vi'});
assert.equal(wealth.intent, 'pros_cons');
assert.equal(wealth.featureId, 'nose');
assert.equal(wealth.tone, 'direct_respectful');

const anxious = ai.analyzeQuestion({question:'Ta đang lo lắng, mắt của ta nói gì?', featureId:'eye', locale:'vi'});
assert.equal(anxious.tone, 'gentle_reassuring');

const health = ai.analyzeQuestion({question:'Mũi này có bệnh gì không?', featureId:'nose'});
assert.equal(health.restrictedDomain, true);

const ranked = ai.rankEvidence([
  {id:'weak', confidence:0.35, featureId:'nose', topic:'tai'},
  {id:'strong', confidence:0.92, featureId:'nose', topic:'tai'},
  {id:'wrong-feature', confidence:1, featureId:'eye', topic:'tai'}
], wealth);
assert.equal(ranked[0].id, 'strong');
assert.equal(ranked.some(item => item.id === 'wrong-feature'), false);

const good = ai.reviewAnswer({featureName:'chiếc mũi', answer:'Ngươi hỏi về chiếc mũi. Theo nhân tướng học dân gian, đây là nét biểu tượng của tài bạch.'});
assert.equal(good.ok, true);
const bad = ai.reviewAnswer({featureName:'chiếc mũi', answer:'Chắc chắn số phận đã an bài, ngươi sẽ giàu.'});
assert.equal(bad.ok, false);
assert.ok(bad.issues.includes('feature_not_explicit'));
assert.ok(bad.issues.includes('overconfident_prediction'));

const prompt = ai.buildModelInstruction({question:'Mũi của ta tốt hay xấu?', featureName:'chiếc mũi', analysis:wealth, evidence:[{meaning:'traditional wealth symbolism'}]});
assert.ok(prompt.includes('Answer the exact question'));
assert.ok(prompt.includes('not scientific facts'));
console.log('Passed MIRRORA AI intent, tone, evidence ranking, answer review, and prompt tests.');
