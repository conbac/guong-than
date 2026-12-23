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

const source = html.slice(normStart, normEnd)
  + html.slice(featureStart, featureEnd)
  + '\\nglobalThis.detectFeatureQuestion = detectFeatureQuestion;';
const sandbox = {};
runInNewContext(source, sandbox);
const detect = sandbox.detectFeatureQuestion;

const cases = [
  ['Đôi mắt của ta nói lên điều gì về tình duyên?', 'eye'],
  ['Mắt của ta có tốt về tình duyên không?', 'eye'],
  ['Tướng mũi của ta có tốt về tài lộc không?', 'nose'],
  ['Trán của ta có thuận lợi cho sự nghiệp không?', 'forehead'],
  ['Xem vận khí hôm nay qua khuôn mặt.', null],
  ['Khuôn mặt của ta có đặc điểm gì về hậu vận?', null],
  ['Tình duyên của ta thế nào?', null],
  ['Hãy xem tình duyên qua khuôn mặt.', null],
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
console.log('Passed ' + cases.length + ' face-question routing cases.');
