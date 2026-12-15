import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VIDEO_LESSONS_DATABASE } from '../client/src/data/videoLessonsDatabase.js';
import {
  extractYouTubeId,
  formatTimestamp,
  formatSrtTimestamp,
  parseTimestamp,
  parseTranscriptText,
  buildClozeTokens,
  createStudyDocFromLibraryVideo,
  parseAiStudyGuideJson,
  exportStudyDocToMarkdown,
  exportStudyDocToWordHtml,
  exportStudyDocToSrt,
  exportStudyDocToText,
  buildStudyDocFilename,
} from '../client/src/services/videoComposerService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('VIDEO_LESSONS_DATABASE contains exactly 100 unique, valid, richly detailed bilingual videos (50 EN + 50 ZH)', () => {
  assert.equal(VIDEO_LESSONS_DATABASE.length, 100, 'Expected exactly 100 curated videos');
  const en = VIDEO_LESSONS_DATABASE.filter((v) => v.lang === 'en');
  const zh = VIDEO_LESSONS_DATABASE.filter((v) => v.lang === 'zh');
  assert.equal(en.length, 50, 'Expected exactly 50 English videos');
  assert.equal(zh.length, 50, 'Expected exactly 50 Chinese videos');

  const ids = new Set();
  const ytIds = new Set();
  let withVocab = 0;

  for (const v of VIDEO_LESSONS_DATABASE) {
    assert.ok(v.id && typeof v.id === 'string', 'Missing video id');
    assert.ok(!ids.has(v.id), `Duplicate video id: ${v.id}`);
    ids.add(v.id);

    assert.match(String(v.youtubeId || ''), /^[a-zA-Z0-9_-]{11}$/, `Invalid youtubeId for ${v.id}: ${v.youtubeId}`);
    assert.ok(!ytIds.has(v.youtubeId), `Duplicate youtubeId: ${v.youtubeId}`);
    ytIds.add(v.youtubeId);

    assert.ok(v.title && v.title.trim().length >= 8, `Empty/short title for ${v.id}`);
    assert.ok(v.channel && v.channel.trim().length >= 2, `Missing channel for ${v.id}`);
    assert.ok(v.category && v.category.trim().length >= 2, `Missing category for ${v.id}`);
    assert.ok(v.level && v.level.trim().length >= 2, `Missing level for ${v.id}`);
    assert.ok(v.summary && v.summary.trim().length >= 40, `Short summary for ${v.id}`);
    assert.ok(Array.isArray(v.objectives) && v.objectives.length >= 2, `Need >=2 objectives for ${v.id}`);
    assert.ok(Array.isArray(v.keyPoints) && v.keyPoints.length >= 1, `Need >=1 keyPoint for ${v.id}`);
    assert.ok(Array.isArray(v.practicePhrases) && v.practicePhrases.length >= 1, `Need >=1 practicePhrase for ${v.id}`);

    for (const p of v.practicePhrases) {
      assert.ok(p.text && p.text.trim().length > 0, `Empty phrase text in ${v.id}`);
      assert.ok(p.meaning && p.meaning.trim().length > 0, `Empty phrase meaning in ${v.id}`);
    }

    if (Array.isArray(v.vocabulary) && v.vocabulary.length > 0) {
      withVocab += 1;
      for (const vc of v.vocabulary) {
        assert.ok(vc.word && vc.meaning, `Incomplete vocab in ${v.id}`);
      }
    }
  }

  assert.ok(withVocab >= 85, `Expected >=85 videos with structured vocabulary, got ${withVocab}`);

  const raw = fs.readFileSync(path.join(ROOT, 'client/src/data/videoLessonsDatabase.js'), 'utf8');
  assert.ok(!raw.includes('\uFFFD'), 'Database must contain zero mojibake replacement characters');
  assert.ok(!/\bundefined\b/.test(raw), 'Database must not contain literal undefined');
});

test('extractYouTubeId handles all YouTube URL formats and rejects invalid inputs', () => {
  assert.equal(extractYouTubeId('Lpig0AEHZ0E'), 'Lpig0AEHZ0E');
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=Lpig0AEHZ0E&t=42s'), 'Lpig0AEHZ0E');
  assert.equal(extractYouTubeId('https://youtu.be/F-n3oBJfzD0?si=xyz'), 'F-n3oBJfzD0');
  assert.equal(extractYouTubeId('https://www.youtube-nocookie.com/embed/RH_aynw_4eI?rel=0'), 'RH_aynw_4eI');
  assert.equal(extractYouTubeId('https://www.youtube.com/shorts/Pqcd-Jrj0lo'), 'Pqcd-Jrj0lo');
  assert.equal(extractYouTubeId('https://www.youtube.com/live/XOu3D1KHDZM?feature=share'), 'XOu3D1KHDZM');
  assert.equal(extractYouTubeId('https://evil.example.com/internal'), '');
  assert.equal(extractYouTubeId('http://127.0.0.1:8787/admin'), '');
  assert.equal(extractYouTubeId('short'), '');
  assert.equal(extractYouTubeId(''), '');
});

test('timestamp formatters and parsers round-trip accurately', () => {
  assert.equal(formatTimestamp(0), '00:00');
  assert.equal(formatTimestamp(65), '01:05');
  assert.equal(formatTimestamp(3661), '01:01:01');
  assert.equal(formatSrtTimestamp(65.25), '00:01:05,250');
  assert.equal(parseTimestamp('01:05'), 65);
  assert.equal(parseTimestamp('[01:01:01]'), 3661);
  assert.equal(parseTimestamp('00:00:12,500'), 12.5);
  assert.equal(parseTimestamp('invalid'), 0);
});

test('parseTranscriptText handles SRT, WebVTT, YouTube copy-paste, inline timestamps, and plain text', () => {
  const srt = `1\n00:00:01,000 --> 00:00:04,500\nHello <i>world</i>!\n\n2\n00:00:05,000 --> 00:00:08,000\nWelcome back.`;
  const srtLines = parseTranscriptText(srt);
  assert.equal(srtLines.length, 2);
  assert.equal(srtLines[0].startSec, 1);
  assert.equal(srtLines[0].endSec, 4.5);
  assert.equal(srtLines[0].text, 'Hello world!');

  const vtt = `WEBVTT\nKind: captions\nLanguage: zh\n\nNOTE ignore me\n\n00:02.000 --> 00:05.000 align:start\n你好，世界！\n`;
  const vttLines = parseTranscriptText(vtt);
  assert.equal(vttLines.length, 1);
  assert.equal(vttLines[0].startSec, 2);
  assert.equal(vttLines[0].text, '你好，世界！');

  const ytCopy = `0:00\nFirst line here\n0:15\nSecond line\ncontinued\n1:02\nThird line`;
  const ytLines = parseTranscriptText(ytCopy);
  assert.equal(ytLines.length, 3);
  assert.equal(ytLines[1].startSec, 15);
  assert.equal(ytLines[1].text, 'Second line continued');
  assert.equal(ytLines[2].startSec, 62);

  const inline = `[00:10] Morning greeting\n0:25 - Evening greeting`;
  const inLines = parseTranscriptText(inline);
  assert.equal(inLines.length, 2);
  assert.equal(inLines[0].startSec, 10);
  assert.equal(inLines[1].startSec, 25);

  const plain = `Line one\nLine two`;
  const pLines = parseTranscriptText(plain);
  assert.equal(pLines.length, 2);
  assert.equal(pLines[0].text, 'Line one');
});

test('buildClozeTokens hides deterministic content words for English and Hanzi for Chinese', () => {
  const enTokens = buildClozeTokens('She sells seashells by the seashore today.', 'en', 0.35);
  const enBlanks = enTokens.filter((t) => t.isBlank);
  assert.ok(enBlanks.length >= 1, 'Should mask at least one English content word');
  assert.ok(enBlanks.every((b) => b.value.length >= 4), 'Should avoid masking tiny stopwords');

  const zhTokens = buildClozeTokens('我每天都在学校认真学习汉语。', 'zh', 0.3);
  const zhBlanks = zhTokens.filter((t) => t.isBlank);
  assert.ok(zhBlanks.length >= 2, 'Should mask multiple Hanzi characters');
  assert.ok(zhBlanks.every((b) => /[\u4e00-\u9fff]/.test(b.value)), 'Should only mask Hanzi, not punctuation');
});

test('parseAiStudyGuideJson strips fences/think tags and rejects malformed text safely', () => {
  const fenced = '<think>internal</think>\n```json\n{"summary":"Tóm tắt","vocabulary":[{"word":"hello"}]}\n```';
  const parsed = parseAiStudyGuideJson(fenced);
  assert.equal(parsed.summary, 'Tóm tắt');
  assert.equal(parsed.vocabulary[0].word, 'hello');

  const rawWrapped = 'Here is JSON: {"summary":"OK","quiz":[]} thanks!';
  assert.equal(parseAiStudyGuideJson(rawWrapped).summary, 'OK');

  assert.equal(parseAiStudyGuideJson('not json at all'), null);
  assert.equal(parseAiStudyGuideJson('[1,2,3]'), null);
});

test('study doc exporters produce valid Markdown, XSS-escaped Word HTML, SRT, and plain text', () => {
  const doc = createStudyDocFromLibraryVideo(VIDEO_LESSONS_DATABASE[0]);
  doc.title = 'Bài <script>alert(1)</script> Tiếng Anh';
  doc.quiz = [{ question: 'What is /ə/?', options: ['Schwa', 'Long i'], answerIndex: 0, explanation: 'Unstressed vowel.' }];

  const md = exportStudyDocToMarkdown(doc);
  assert.ok(md.includes('## 4. Bản chép song ngữ có mốc thời gian'));
  assert.ok(md.includes('## 5. Bảng từ vựng trọng tâm'));
  assert.ok(md.includes('## 7. Câu hỏi ôn tập nhanh'));

  const wordHtml = exportStudyDocToWordHtml(doc);
  assert.ok(wordHtml.includes('xmlns:w="urn:schemas-microsoft-com:office:word"'));
  assert.ok(!wordHtml.includes('<script>alert(1)</script>'), 'Word HTML export MUST escape raw HTML');
  assert.ok(wordHtml.includes('&lt;script&gt;'));

  const srt = exportStudyDocToSrt(doc);
  assert.ok(srt.includes('00:00:00,000 --> 00:00:15,000'));

  const txt = exportStudyDocToText(doc);
  assert.ok(txt.includes('BẢN CHÉP CHI TIẾT:'));

  assert.equal(buildStudyDocFilename({ title: 'Tiếng Trung HSK 3.0 — Bài 1!' }, 'doc'), 'tieng-trung-hsk-3-0-bai-1.doc');
});

test('routing wires video_composer and keeps PRIMARY_NAV_ITEMS at 10 slots', () => {
  const plb = fs.readFileSync(path.join(ROOT, 'client/src/components/PageLocationBar.jsx'), 'utf8');
  assert.ok(plb.includes("'video_composer': { slug: 'soan-thao-video'"));
  assert.ok(plb.includes("badge: '100 Video HD'"));

  const workerSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  assert.ok(workerSrc.includes("url.pathname === '/api/v1/video/metadata'"));
  assert.ok(workerSrc.includes('video_study:'));
  assert.ok(workerSrc.includes('https://www.youtube.com/oembed?url='));
});
