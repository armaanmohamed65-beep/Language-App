import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

test('firestore.rules includes rules_version 2 and global deny-all fallback', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2'/);
  assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('firestore.rules enforces email verification and bootstrapped admin', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /armaanmohamed65@gmail\.com/);
});

test('firestore.rules blocks ghost fields and ID poisoning', () => {
  assert.match(rulesContent, /isValidId\(id\)/);
  assert.match(rulesContent, /data\.keys\(\)\.hasOnly\(/);
  assert.match(rulesContent, /affectedKeys\(\)\.hasOnly\(/);
});

test('firestore.rules isolates user PII and subcollections to owner or admin', () => {
  assert.match(rulesContent, /match \/users\/\{userId\}[\s\S]*allow get: if isValidId\(userId\) && \(isOwner\(userId\) \|\| isAdmin\(\)\);/);
  assert.match(rulesContent, /allow list: if isAdmin\(\);/);
  assert.match(rulesContent, /match \/progress\/\{lessonId\}/);
  assert.match(rulesContent, /match \/vocabulary\/\{wordId\}/);
  assert.match(rulesContent, /match \/mistakes\/\{mistakeId\}/);
  assert.match(rulesContent, /match \/certificates\/\{certId\}/);
  assert.match(rulesContent, /match \/subscriptions\/\{subId\}/);
});
