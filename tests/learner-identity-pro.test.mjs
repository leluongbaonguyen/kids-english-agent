import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  extractLearnerShortName,
  stripHonorificPrefix,
  computeNameInitials,
  resolveLearnerIdentity,
  notifyLearnerIdentityChanged
} from '../client/src/services/learnerIdentityEngine.js';
import { getEnglishDeepVocabBundle } from '../client/src/utils/englishDeepVocabEngine.js';
import { getChineseDeepVocabBundle } from '../client/src/utils/chineseDeepVocabEngine.js';
import { getSuperDetailedVocabInfo } from '../client/src/constants/kidsVocabularyDatabase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function createMockLocalStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); }
  };
}

test('extractLearnerShortName parses Vietnamese compound & single given names accurately', () => {
  const cases = [
    ['Nguyễn Ngọc Minh Anh', 'Minh Anh'],
    ['Bé Nguyễn Ngọc Minh Anh', 'Minh Anh'],
    ['Trần Gia Bảo', 'Gia Bảo'],
    ['Bé Trần Gia Bảo', 'Gia Bảo'],
    ['Trần Văn Hùng', 'Hùng'],
    ['Nguyễn Thị Lan', 'Lan'],
    ['Lê Hoàng Bảo Vy', 'Bảo Vy'],
    ['Lê Bảo', 'Bảo'],
    ['Phạm Khánh Linh', 'Khánh Linh'],
    ['Đỗ Minh Khôi', 'Minh Khôi'],
    ['Võ Tuấn Kiệt', 'Tuấn Kiệt'],
    ['Alex', 'Alex'],
    ['', 'Học Viên']
  ];
  for (const [input, expected] of cases) {
    assert.equal(
      extractLearnerShortName(input),
      expected,
      `Expected short name of "${input}" to be "${expected}"`
    );
  }
  assert.equal(stripHonorificPrefix('Bé Nguyễn Ngọc Minh Anh'), 'Nguyễn Ngọc Minh Anh');
  assert.equal(computeNameInitials('Trần Gia Bảo'), 'TB');
});

test('resolveLearnerIdentity personalizes every role cleanly without leaking Minh Anh', () => {
  // 1. Unauthenticated / SSR safe neutral defaults
  const guest = resolveLearnerIdentity(null);
  assert.equal(guest.hasRealUser, false);
  assert.equal(guest.fullName, 'Học Viên');
  assert.equal(guest.exampleSubjectEn, 'Alex');
  assert.equal(guest.exampleSubjectVi, 'bạn');
  assert.equal(guest.isMinhAnh, false);
  assert.doesNotMatch(JSON.stringify(guest), /Minh Anh|Bảo Nguyên/i);

  // 2. Regular young student account (age 8)
  const giaBao = resolveLearnerIdentity({
    id: 'u_giabao',
    username: 'giabao',
    displayName: 'Trần Gia Bảo',
    role: 'student',
    age: 8
  });
  assert.equal(giaBao.hasRealUser, true);
  assert.equal(giaBao.fullName, 'Trần Gia Bảo');
  assert.equal(giaBao.shortName, 'Gia Bảo');
  assert.equal(giaBao.callNameCap, 'Bé Gia Bảo');
  assert.equal(giaBao.vocative, 'Gia Bảo ơi');
  assert.equal(giaBao.upperFullName, 'TRẦN GIA BẢO');
  assert.equal(giaBao.guardianLabel, 'Phụ Huynh & Giáo Viên');
  assert.equal(giaBao.exampleSubjectEn, 'Gia Bảo');
  assert.equal(giaBao.exampleSubjectVi, 'Gia Bảo');
  assert.equal(giaBao.isMinhAnh, false);
  assert.doesNotMatch(JSON.stringify(giaBao), /Minh Anh|Bảo Nguyên/i);

  // 3. Teen / adult student account (age 16 -> no forced "Bé")
  const khanhLinh = resolveLearnerIdentity({
    id: 'u_kl',
    username: 'khanhlinh',
    displayName: 'Phạm Khánh Linh',
    role: 'student',
    age: 16
  });
  assert.equal(khanhLinh.fullName, 'Phạm Khánh Linh');
  assert.equal(khanhLinh.shortName, 'Khánh Linh');
  assert.equal(khanhLinh.callNameCap, 'Khánh Linh');
  assert.equal(khanhLinh.isMinhAnh, false);

  // 4. Minh Anh account preserves her full personalization & guardian label
  const minhAnh = resolveLearnerIdentity({
    id: 'u_ma',
    username: 'minhanh',
    displayName: 'Nguyễn Ngọc Minh Anh',
    role: 'student',
    age: 7
  });
  assert.equal(minhAnh.fullName, 'Nguyễn Ngọc Minh Anh');
  assert.equal(minhAnh.shortName, 'Minh Anh');
  assert.equal(minhAnh.callNameCap, 'Bé Minh Anh');
  assert.equal(minhAnh.isMinhAnh, true);
  assert.equal(minhAnh.guardianLabel, 'Ba Bảo Nguyên');

  // 5. Admin / Teacher account
  const teacher = resolveLearnerIdentity({
    id: 'u_teacher',
    username: 'teacher1',
    displayName: 'Cô Mai Phương',
    role: 'teacher'
  });
  assert.equal(teacher.isAdmin, true);
  assert.equal(teacher.roleLabel, 'Giáo Viên');
  assert.equal(teacher.fullName, 'Cô Mai Phương');
  assert.doesNotMatch(JSON.stringify(teacher), /Minh Anh|Bảo Nguyên/i);
});

test('Profile edits & dynamic English/Chinese vocab engines update in real time with cache invalidation', () => {
  const prevStorage = globalThis.localStorage;
  const mockStorage = createMockLocalStorage();
  globalThis.localStorage = mockStorage;

  try {
    // Active student: Trần Gia Bảo with custom parent name
    mockStorage.setItem('v5_user_info', JSON.stringify({
      id: 'u_gb',
      username: 'giabao',
      displayName: 'Trần Gia Bảo',
      role: 'student',
      age: 9
    }));
    mockStorage.setItem('kids_user_profile_data', JSON.stringify({
      fullName: 'Trần Gia Bảo',
      nickname: 'Gia Bảo',
      parentName: 'Mẹ Thu Hương',
      age: '9'
    }));

    const resolved = resolveLearnerIdentity();
    assert.equal(resolved.fullName, 'Trần Gia Bảo');
    assert.equal(resolved.shortName, 'Gia Bảo');
    assert.equal(resolved.guardianLabel, 'Mẹ Thu Hương');

    const enBundle = getEnglishDeepVocabBundle({
      id: 'test_happy',
      word: 'happy',
      meaning: 'vui vẻ',
      type: 'Adjective',
      level: 'L1'
    });
    const enBlob = JSON.stringify(enBundle);
    assert.match(enBlob, /Gia Bảo/);
    assert.doesNotMatch(enBlob, /Minh Anh/);

    const zhBundle = getChineseDeepVocabBundle({
      id: 'test_zh_sleep',
      hanzi: '睡觉',
      pinyin: 'shuìjiào',
      meaning: 'ngủ',
      pos: 'Động từ ly hợp',
      hsk: 1
    });
    const zhBlob = JSON.stringify(zhBundle);
    assert.match(zhBlob, /Gia Bảo/);
    assert.doesNotMatch(zhBlob, /Minh Anh/);

    const detail = getSuperDetailedVocabInfo({
      id: 'test_zebra',
      word: 'Zebra',
      meaning: 'con ngựa vằn',
      level: 'L1'
    });
    assert.match(detail.funFact, /Gia Bảo/);
    assert.doesNotMatch(detail.funFact, /Minh Anh/);

    // Now switch student live -> Phạm Khánh Linh & invalidate caches
    mockStorage.setItem('v5_user_info', JSON.stringify({
      id: 'u_kl',
      username: 'khanhlinh',
      displayName: 'Phạm Khánh Linh',
      role: 'student',
      age: 15
    }));
    mockStorage.setItem('kids_user_profile_data', JSON.stringify({
      fullName: 'Phạm Khánh Linh',
      nickname: '',
      parentName: 'Ba Quốc Anh',
      age: '15'
    }));
    notifyLearnerIdentityChanged({ fullName: 'Phạm Khánh Linh' });

    const enBundle2 = getEnglishDeepVocabBundle({
      id: 'test_happy',
      word: 'happy',
      meaning: 'vui vẻ',
      type: 'Adjective',
      level: 'L1'
    });
    const enBlob2 = JSON.stringify(enBundle2);
    assert.match(enBlob2, /Khánh Linh/);
    assert.doesNotMatch(enBlob2, /Gia Bảo|Minh Anh/);
  } finally {
    if (prevStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevStorage;
  }
});

test('Full-system static audit: zero stray hardcoded learner/parent names in personalized UI & engines', () => {
  const cleanFiles = [
    'client/src/components/KidsEnglishDashboard.jsx',
    'client/src/components/ParentDashboardModal.jsx',
    'client/src/components/HomeworkGradingStudioModal.jsx',
    'client/src/components/HomeHubPage.jsx',
    'client/src/components/SystemVerticalSidebar.jsx',
    'client/src/components/LandingIntroHero.jsx',
    'client/src/components/MemoryMatchGame.jsx',
    'client/src/components/CoStudyMultiplayerHub.jsx',
    'client/src/components/BackgroundMusicPlayer.jsx',
    'client/src/components/CMSContentAuthoringModal.jsx',
    'client/src/components/AdminDashboardView.jsx',
    'client/src/utils/englishDeepVocabEngine.js',
    'client/src/utils/chineseDeepVocabEngine.js',
    'client/src/constants/kidsVocabularyDatabase.js'
  ];

  const forbiddenPattern = /Bé Minh Anh|Minh Anh ơi|Ba Bảo Nguyên|Ba Lê Lương Bảo Nguyên|Bé Bắp|Con gái ơi/i;
  for (const rel of cleanFiles) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(
      src,
      forbiddenPattern,
      `Found stray hardcoded learner/parent name in ${rel}`
    );
  }

  // Verify live wiring in App, UserProfileAuthModal, Header, aiCoachHub, and Worker Edge AI
  const appSrc = fs.readFileSync(path.join(ROOT, 'client/src/App.jsx'), 'utf8');
  assert.match(appSrc, /syncDocumentTitleForLearner/);
  assert.match(appSrc, /LEARNER_IDENTITY_EVENT/);

  const profileSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/UserProfileAuthModal.jsx'), 'utf8');
  assert.match(profileSrc, /notifyLearnerIdentityChanged/);

  const headerSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/Header.jsx'), 'utf8');
  assert.match(headerSrc, /useLearnerIdentity/);

  const aiHubSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/aiCoachHub.js'), 'utf8');
  assert.match(aiHubSrc, /getActiveLearnerIdentity/);

  const workerSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  assert.match(workerSrc, /QUY TẮC XƯNG HÔ BẮT BUỘC/);
});
