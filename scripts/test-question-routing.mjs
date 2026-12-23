import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(resolve(here, '../index.html'), 'utf8');

const normStart = html.indexOf('const norm =');
const normEnd = html.indexOf('const KW =', normStart);
const featureStart = html.indexOf('const FEATURE_QUESTIONS =');
const featureEnd = html.indexOf('function buildFeatureReading', featureStart);
assert.ok(normStart >= 0 && normEnd > normStart, 'Question normalizer must exist');
assert.ok(featureStart >= 0 && featureEnd > featureStart, 'Feature routing block must exist');

const source = html.slice(normStart, featureEnd)
  + '\nglobalThis.detectFeatureQuestion = detectFeatureQuestion; globalThis.detectTopic = detectTopic;';
const sandbox = {};
runInNewContext(source, sandbox);
const detect = sandbox.detectFeatureQuestion;
const detectTopic = sandbox.detectTopic;

const cases = [
  ['Đôi mắt của ta nói lên điều gì về tình duyên?', 'eye'],
  ['Mắt của ta có tốt về tình duyên không?', 'eye'],
  ['Độ mở mắt của ta thế nào?', 'eyeOpen'],
  ['Mắt to hay nhỏ?', 'eyeOpen'],
  ['mặt của ta có gì đặc biệt?', null],
  ['Tướng mũi của ta có tốt về tài lộc không?', 'nose'],
  ['Trán của ta có thuận lợi cho sự nghiệp không?', 'forehead'],
  ['Xem vận khí hôm nay qua khuôn mặt.', null],
  ['Khuôn mặt của ta có đặc điểm gì về hậu vận?', null],
  ['Tình duyên của ta thế nào?', null],
  ['Hãy xem tình duyên qua khuôn mặt.', null],
  ['Tình duyên qua khuôn mặt của ta thế nào?', null],
  ['Dáng khuôn mặt của ta thuộc ngũ hình nào?', 'faceShape'],
  ['What do my eyes say about my love life?', 'eye'],
  ['What does my nose say about wealth?', 'nose'],
  ['What does my face say about later life?', null],
  ['mat', null]
];

for (const [question, expected] of cases) {
  const actual = detect(question)?.id ?? null;
  assert.equal(actual, expected, question + ' should route to ' + expected);
}
const fullFeatureCases = [
  ['Đuôi mắt của ta thế nào?', 'eyeTail'],
  ['Khoảng cách hai mắt của ta ra sao?', 'eyeSpacing'],
  ['Độ mở mắt của ta thế nào?', 'eyeOpen'],
  ['Đôi mắt của ta nói lên điều gì?', 'eye'],
  ['Lông mày của ta có nét gì?', 'brow'],
  ['Ấn đường của ta ra sao?', 'glabella'],
  ['Cánh mũi của ta thế nào?', 'noseWing'],
  ['Sống mũi của ta có đẹp không?', 'noseBridge'],
  ['Chiếc mũi của ta thế nào?', 'nose'],
  ['Đôi môi của ta nói gì?', 'lips'],
  ['Miệng của ta có nét gì?', 'mouth'],
  ['Cằm và đường hàm của ta ra sao?', 'chinJaw'],
  ['Vùng trán của ta thế nào?', 'forehead'],
  ['Dáng khuôn mặt của ta thuộc ngũ hình nào?', 'faceShape'],
  ['What do my eyes say about love?', 'eye'],
  ['What does my nose say about wealth?', 'nose'],
  ['What is my face shape?', 'faceShape']
];
for (const [question, expected] of fullFeatureCases) {
  const actual = detect(question)?.id ?? null;
  assert.equal(actual, expected, question + ' should route to ' + expected);
}

for (const [question, expectedTopic] of [
  ['Xem vận khí hôm nay qua khuôn mặt.', 'nay'],
  ['Khuôn mặt của ta có đặc điểm gì về hậu vận?', 'hau'],
  ['Tình duyên của ta thế nào?', 'tinh'],
  ['Hãy xem tình duyên qua khuôn mặt.', 'tinh']
]) {
  const result = detectTopic(question);
  assert.equal(result.topic, expectedTopic, question + ' should retain its topic');
  assert.deepEqual(Array.from(result.focusKeys), [], question + ' must not invent a facial feature');
}
assert.equal(detectTopic('Mắt của ta nói gì về tình duyên?').focusKeys.length, 3);
console.log('Passed ' + cases.length + ' base routes, ' + fullFeatureCases.length + ' full-feature routes, and 5 topic/focus separation checks.');
