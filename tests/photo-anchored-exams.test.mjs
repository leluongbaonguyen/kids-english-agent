import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { expandHskExamTo100 } from '../client/src/services/hsk100QuestionComposer.js';
import { getHskSectionSuperCatalog, getHskLevelSuperCatalog, buildHskSuperExam } from '../client/src/services/hskSuperExamsCatalog.js';
import { getEnglishExamCatalog } from '../client/src/constants/englishExamsBlueprint.js';
import { buildEnglishExamFromMeta } from '../client/src/services/englishExamContentBank.js';
import { applyDifficultyToExam } from '../client/src/services/examDifficultyLadder.js';
import {
  sanitizePhotoCaption,
  detectMicroConcept,
  getPhotoExamCatalogStats,
  buildPhotoAnchoredHskExam,
  buildPhotoAnchoredEnglishExam,
  buildPhotoAnchoredExercisePack,
  buildMaster1000SeriesExam,
  getMaster1000PhotoSeriesMeta
} from '../client/src/services/photoAnchoredExamEngine.js';
import { HSK_EXAMS_DATABASE } from '../client/src/constants/hskExamsDatabase.js';

function readText(rel) {
  return fs.readFileSync(path.resolve(rel), 'utf8');
}

test('Photo-Anchored catalog unifies ALL 1,031 unique real photos across 32 semantic domains', () => {
  const stats = getPhotoExamCatalogStats();
  assert.equal(stats.totalPhotos, 1031);
  assert.equal(stats.heroPhotos, 31);
  assert.equal(stats.poolPhotos, 1000);
  assert.equal(stats.domainCount, 32);
  assert.equal(stats.domains.length, 32);
  for (const d of stats.domains) {
    assert.ok(d.count >= 31, `Domain ${d.id} must have >= 31 photos, got ${d.count}`);
  }
});

test('sanitizePhotoCaption strips raw Wikimedia noise & detectMicroConcept extracts exact subjects', () => {
  const c1 = sanitizePhotoCaption('Gmina Krzywda ~21jpoghg', 'green_energy', ['photovoltaic', 'solar'], 'vi');
  assert.ok(!/jpoghg|~|gmina|krzywda/i.test(c1), `Noisy caption leaked: ${c1}`);

  const c2 = sanitizePhotoCaption('Tabla Belex pred Black Out - panoramio', 'bank_finance', ['bank', 'building'], 'vi');
  assert.ok(!/panoramio/i.test(c2), `Panoramio leaked: ${c2}`);

  const c3 = sanitizePhotoCaption('Mystery Building', 'cyber_law', ['building', 'court'], 'en');
  assert.ok(!/mystery/i.test(c3) && c3.trim() !== 'Building', `Vague Mystery Building caption leaked: ${c3}`);

  assert.equal(detectMicroConcept({ d: 'tea_house', c: 'GP1 Chun Mee OPA Sencha green tea', k: ['green', 'tea'] }).zh, '绿茶');
  assert.equal(detectMicroConcept({ d: 'train_station', c: 'Ticket booth machines at KLCC LRT', k: ['ticket', 'booth'] }).zh, '售票处');
  assert.equal(detectMicroConcept({ d: 'museum_heritage', c: 'Temple of Literature Hanoi', k: ['hanoi', 'literature'] }).zh, '河内文庙');
  assert.equal(detectMicroConcept({ d: 'cyber_law', c: 'Wooden courtroom gavel', k: ['gavel'] }).zh, '法槌');
});

test('100-question Photo-Anchored HSK & English exams have 100/100 UNIQUE real photos, canonical option objects, official exam structures & zero stray audio on reading (v72)', () => {
  const assertCanonicalExam = (exam, label) => {
    const keyDist = [0, 0, 0, 0];
    let objMcqCount = 0;
    for (const q of exam.questions) {
      assert.ok(typeof q.explanation === 'string' && q.explanation.trim().length > 20, `Missing q.explanation in ${label} ${q.id}`);
      if (q.skill !== 'listening') {
        assert.ok(!q.audioText && !q.audioTurns && !q.dialogueTurns, `Stray listening audio attached to ${q.skill} item ${label} ${q.id}`);
      } else {
        assert.ok(Boolean(q.audioText), `Listening item missing audioText in ${label} ${q.id}`);
      }
      if (['mcq', 'true_false', 'tfng', 'error_spot'].includes(q.type)) {
        assert.ok(Array.isArray(q.options) && q.options.length >= 2, `Missing options on ${label} ${q.id}`);
        for (const o of q.options) {
          assert.equal(typeof o, 'object', `Option MUST be an object (not bare string!) in ${label} ${q.id}`);
          assert.ok(o !== null && typeof o.text === 'string' && o.text.trim().length > 0, `Blank option.text in ${label} ${q.id}`);
          assert.ok(typeof o.id === 'string' && o.id.length === 1, `Missing option.id in ${label} ${q.id}`);
        }
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
        if (q.options.length === 4) {
          keyDist[q.correctIndex] += 1;
          objMcqCount += 1;
        }
      }
    }
    return { keyDist, objMcqCount };
  };

  // HSK 1, 2, 4, 6, 7-9 authentic structures
  const hsk1 = buildPhotoAnchoredHskExam({ domainFilter: 'all', level: 1, questionCount: 40, seed: 2 });
  assert.ok(hsk1.questions.some((q) => q.type === 'true_false'));
  assert.ok(hsk1.questions.every((q) => q.skill === 'listening' || q.skill === 'reading'));
  assertCanonicalExam(hsk1, 'hsk1');

  const hsk4 = buildPhotoAnchoredHskExam({ domainFilter: 'all', level: 4, questionCount: 100, seed: 7 });
  assert.equal(hsk4.isPhotoAnchored, true);
  assert.equal(hsk4.questions.length, 100);
  const hskUrls = new Set(hsk4.questions.map((q) => q.visual.photoUrl));
  assert.equal(hskUrls.size, 100);
  assert.ok(hsk4.questions.some((q) => q.type === 'true_false'));
  assert.ok(hsk4.questions.some((q) => q.type === 'word_order'));
  assert.ok(hsk4.questions.some((q) => q.type === 'writing'));
  assert.ok(hsk4.questions.some((q) => q.type === 'speaking'));
  const { keyDist: hskKeyDist } = assertCanonicalExam(hsk4, 'hsk4');
  assert.ok(hskKeyDist.every((cnt) => cnt >= 5), `Unbalanced HSK4 4-option keys: ${JSON.stringify(hskKeyDist)}`);

  const hsk7 = buildPhotoAnchoredHskExam({ domainFilter: 'all', level: 7, questionCount: 100, seed: 9 });
  assert.ok(hsk7.questions.some((q) => q.type === 'error_spot'));
  assert.ok(hsk7.questions.some((q) => q.type === 'translation'));
  assert.ok(hsk7.questions.some((q) => q.type === 'writing'));
  assert.ok(hsk7.questions.some((q) => q.type === 'speaking'));
  assertCanonicalExam(hsk7, 'hsk7');

  // Different seed produces distinct photo set
  const hsk2 = buildPhotoAnchoredHskExam({ domainFilter: 'all', level: 4, questionCount: 100, seed: 8 });
  const overlap = hsk2.questions.filter((q) => hskUrls.has(q.visual.photoUrl)).length;
  assert.ok(overlap < 50, `Seed 7 vs 8 should rotate photos aggressively (overlap=${overlap}/100)`);

  // English IELTS / TOEIC / VSTEP photo-anchored 100-question official structures
  for (const track of ['ielts', 'toeic', 'vstep']) {
    const en = buildPhotoAnchoredEnglishExam({ track, domainFilter: 'all', questionCount: 100, seed: 3 });
    assert.equal(en.isPhotoAnchored, true);
    assert.equal(en.questions.length, 100);
    const urls = new Set(en.questions.map((q) => q.visual.photoUrl));
    assert.equal(urls.size, 100, `${track} photo-anchored exam must have 100 unique real photos`);
    assertCanonicalExam(en, `en:${track}`);
    if (track === 'toeic') {
      assert.ok(en.questions.some((q) => q.section.startsWith('Part 1')));
      assert.ok(en.questions.some((q) => q.section.startsWith('Part 2') && q.options.length === 3));
      assert.ok(en.questions.some((q) => q.section.startsWith('Part 5')));
      assert.ok(en.questions.some((q) => q.section.startsWith('Part 6')));
      assert.ok(en.questions.some((q) => q.section.startsWith('Part 7')));
    } else if (track === 'ielts') {
      assert.ok(en.questions.some((q) => q.type === 'tfng' && q.options.length === 3));
      assert.ok(en.questions.some((q) => q.type === 'writing'));
      assert.ok(en.questions.some((q) => q.type === 'speaking'));
    } else {
      assert.ok(en.questions.some((q) => q.type === 'writing'));
      assert.ok(en.questions.some((q) => q.type === 'speaking'));
    }
  }

  // Domain-focused exercise pack keeps 100% of questions inside that exact domain & objective only
  const teaDrill = buildPhotoAnchoredExercisePack({ lang: 'zh', domainFilter: 'tea_house', count: 20, seed: 2 });
  assert.equal(teaDrill.questions.length, 20);
  assert.ok(teaDrill.questions.every((q) => q.domain === 'tea_house' && q.visual.semanticDomain === 'tea_house'));
  assert.ok(teaDrill.questions.every((q) => ['mcq', 'true_false', 'tfng', 'error_spot'].includes(q.type)));
  assertCanonicalExam(teaDrill, 'teaDrill');
});

test('PhotoAnchoredExamBuilderPanel is wired cleanly into HSK & English suites with zero-lag & SW v72', () => {
  const panelSrc = readText('client/src/components/PhotoAnchoredExamBuilderPanel.jsx');
  const hskSrc = readText('client/src/components/HskExamSuite.jsx');
  const enSrc = readText('client/src/components/EnglishProExamSuite.jsx');
  assert.ok(!panelSrc.includes('backdrop-blur') && !panelSrc.includes('animate-'));
  assert.ok(panelSrc.includes('speakChineseDialogue') && panelSrc.includes('speakEnglishDialogue'));
  assert.ok(!panelSrc.includes('speakChineseInstant'), 'Must not import nonexistent speakChineseInstant');
  assert.ok(!panelSrc.includes('grid-cols-3'), 'Panel must keep strictly even responsive grids');
  assert.ok(hskSrc.includes('PhotoAnchoredExamBuilderPanel') && hskSrc.includes('!exam.isPhotoAnchored'));
  assert.ok(enSrc.includes('PhotoAnchoredExamBuilderPanel') && enSrc.includes('examObj?.isPhotoAnchored'));
  assert.ok(enSrc.includes("question.skill === 'listening'") && enSrc.includes('optText'));
  assert.ok(readText('client/public/sw.js').includes("CACHE_VERSION = 'v110'"));
});

test('Zero Vietnamese answer options AND zero stale cbt-exams.json cache or Pinyin spoilers (v70)', async () => {
  // Ignore genuine English loanwords like café / résumé / naïve (no ASCII \b after é)
  const cleanEnLoans = (s) => String(s || '').replace(/(cafés?|résumés?|naïve|fiancés?|entrée|façade)/gi, '');
  const VI_RE = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
  const loader = async (lv) => JSON.parse(fs.readFileSync(path.resolve('client/public/data/hsk30', lv === 7 ? 'level-7-9.json' : `level-${lv}.json`), 'utf8'));

  const assertZeroVi = (label, exam) => {
    for (const q of exam.questions || []) {
      for (const o of q.options || []) {
        const raw = typeof o === 'string' ? o : (o?.text || '');
        assert.ok(!VI_RE.test(cleanEnLoans(raw)), `Vietnamese option leaked in ${label} (${q.id}): ${raw}`);
      }
    }
  };

  const cbt = JSON.parse(readText('client/public/data/hsk30/cbt-exams.json'));
  for (const e of cbt) assertZeroVi(`raw:${e.id}`, e);
  for (const e of [cbt[0], cbt[4], cbt[10], cbt[13]]) {
    assertZeroVi(`exp100:${e.id}`, await expandHskExamTo100(e, { shardLoader: loader }));
  }
  for (const sec of ['listening', 'reading']) {
    assertZeroVi(`super:${sec}`, await buildHskSuperExam(getHskSectionSuperCatalog(sec)[0], { shardLoader: loader }));
  }
  assertZeroVi('super:lv3', await buildHskSuperExam(getHskLevelSuperCatalog(3)[0], { shardLoader: loader }));
  assertZeroVi('diff:hsk_cosmic', applyDifficultyToExam(await expandHskExamTo100(cbt[0], { shardLoader: loader }), 'cosmic_universe', 'zh'));
  for (const tr of ['ielts', 'toeic', 'vstep']) {
    assertZeroVi(`en:${tr}`, buildEnglishExamFromMeta(getEnglishExamCatalog(tr)[0]));
  }
  assertZeroVi('photo:hsk', buildPhotoAnchoredHskExam({ level: 3, questionCount: 100 }));
  assertZeroVi('photo:en', buildPhotoAnchoredEnglishExam({ track: 'toeic', questionCount: 100 }));

  // Verify ALL 100 legacy HSK 2–3 exams (1,000 questions) have ZERO Vietnamese answer options!
  for (const leg of HSK_EXAMS_DATABASE) assertZeroVi(`legacy:${leg.id}`, leg);

  // Verify complete 10 x 100 Master Photo Series covers ALL 1,000 unique WebP photos with ZERO overlap across all 10 exams!
  const meta = getMaster1000PhotoSeriesMeta();
  assert.equal(meta.length, 10);
  const allSeriesUrls = new Set();
  for (let p = 1; p <= 10; p += 1) {
    const ex = buildMaster1000SeriesExam({ part: p, lang: 'zh', level: 4 });
    assert.equal(ex.questions.length, 100);
    assertZeroVi(`master1000:zh:p${p}`, ex);
    const enTrack = p % 3 === 0 ? 'vstep' : p % 3 === 1 ? 'ielts' : 'toeic';
    const exEn = buildMaster1000SeriesExam({ part: p, lang: 'en', track: enTrack });
    assert.equal(exEn.questions.length, 100);
    assertZeroVi(`master1000:en:${enTrack}:p${p}`, exEn);
    for (const q of [...ex.questions, ...exEn.questions]) {
      if (['mcq', 'true_false', 'tfng', 'error_spot'].includes(q.type)) {
        for (const o of q.options || []) {
          assert.ok(typeof o === 'object' && o !== null && typeof o.text === 'string' && o.text.trim().length > 0, `Blank or string option in master1000 ${q.id}`);
        }
      }
      if (q.skill !== 'listening') {
        assert.ok(!q.audioText && !q.audioTurns && !q.dialogueTurns, `Stray audio on ${q.skill} ${q.id}`);
      }
    }
    for (const q of ex.questions) {
      assert.ok(q.visual?.photoUrl && !allSeriesUrls.has(q.visual.photoUrl), `Overlap across master series at part ${p}: ${q.visual?.photoUrl}`);
      allSeriesUrls.add(q.visual.photoUrl);
    }
  }
  assert.equal(allSeriesUrls.size, 1000, `Master 10x100 series must cover ALL 1,000 unique pool photos (got ${allSeriesUrls.size})`);

  // Confirm HskCbtQuestionBody hides opt.vi before answer/submit & keeps left pane sticky
  const bodySrc = readText('client/src/components/HskCbtQuestionBody.jsx');
  assert.ok(bodySrc.includes("(submitted || (examMode === 'practice' && answer !== undefined)) && optVi"));
  assert.ok(bodySrc.includes('lg:sticky lg:top-4'));

  // Confirm cbt-exams.json bypasses 24h HTTP caching (root cause of stale Vietnamese options in open app windows!)
  const headersSrc = readText('client/public/_headers');
  const storageSrc = readText('client/src/services/hskCbtStorageService.js');
  assert.ok(headersSrc.includes('/data/hsk30/cbt-exams.json') && headersSrc.includes('no-store'));
  assert.ok(storageSrc.includes("__APP_BUILD_ID__") && storageSrc.includes("cache: 'no-store'"));
  assert.ok(!storageSrc.includes("chọn nghĩa tiếng Việt đúng nhất"), 'Adaptive HSK generator must not emit VI option questions');

  // Confirm examDifficultyLadder has ZERO Vietnamese spoilers inside opt.pinyin
  const ladderSrc = readText('client/src/services/examDifficultyLadder.js');
  const pinyinMatches = ladderSrc.match(/pinyin:\s*'([^']+)'/g) || [];
  const VI_ONLY_SPOILER = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỷỹỵ]/i;
  for (const pm of pinyinMatches) {
    assert.ok(!VI_ONLY_SPOILER.test(pm), `Vietnamese spoiler leaked into opt.pinyin: ${pm}`);
  }

  // Verify v74 ExamExplanationCard removes raw markdown asterisks & upgrades HSK/TOEIC variation banks
  const expCardSrc = readText('client/src/components/ExamExplanationCard.jsx');
  assert.ok(expCardSrc.includes('data-exam-explanation-card="true"') && !expCardSrc.includes('dangerouslySetInnerHTML'));
  assert.ok(bodySrc.includes('ExamExplanationCard'));
  assert.ok(readText('client/src/components/EnglishProExamSuite.jsx').includes('ExamExplanationCard'));
  assert.ok(readText('client/src/components/PhotoAnchoredExamBuilderPanel.jsx').includes('ExamExplanationCard'));
  const hsk6Err = buildPhotoAnchoredHskExam({ level: 6, questionCount: 100, seed: 5 }).questions.filter((q) => q.type === 'error_spot');
  const errRules = new Set(hsk6Err.map((q) => q.grammarPoint));
  assert.ok(errRules.size >= 4, `HSK6 error_spot must rotate >= 4 distinct CTI grammar traps (got ${errRules.size})`);
  const hsk4Wo = buildPhotoAnchoredHskExam({ level: 4, questionCount: 100, seed: 5 }).questions.filter((q) => q.type === 'word_order');
  const woRules = new Set(hsk4Wo.map((q) => q.grammarPoint));
  assert.ok(woRules.size >= 4, `HSK4 word_order must rotate >= 4 distinct CTI grammar frames (got ${woRules.size})`);
  const toeicP5 = buildPhotoAnchoredEnglishExam({ track: 'toeic', questionCount: 100, seed: 4 }).questions.filter((q) => q.section.startsWith('Part 5'));
  const p5Rules = new Set(toeicP5.map((q) => q.grammarPoint));
  assert.ok(p5Rules.size >= 8, `TOEIC Part 5 must test >= 8 distinct grammar rules (got ${p5Rules.size})`);
});
