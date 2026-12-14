import { test } from 'node:test';
import assert from 'node:assert';
import { latinToJavanese as L, javaneseToLatin as J } from './transliterate.mjs';

test('hanacaraka pangram', () => {
  assert.equal(L('hana caraka'), 'ꦲꦤ ꦕꦫꦏ');
  assert.equal(L('data sawala'), 'ꦢꦠ ꦱꦮꦭ');
  assert.equal(L('padha jayanya'), 'ꦥꦝ ꦗꦪꦚ');
  assert.equal(L('maga bathanga'), 'ꦩꦒ ꦧꦛꦔ');
});
test('vowel signs', () => {
  assert.equal(L('siji'), 'ꦱꦶꦗꦶ');
  assert.equal(L('suku'), 'ꦱꦸꦏꦸ');
  assert.equal(L('sate'), 'ꦱꦠꦺ');
  assert.equal(L('soto'), 'ꦱꦺꦴꦠꦺꦴ');
  assert.equal(L('sêga'), 'ꦱꦼꦒ');
});
test('final consonants', () => {
  assert.equal(L('mangan'), 'ꦩꦔꦤ꧀');
  assert.equal(L('pasar'), 'ꦥꦱꦂ');
  assert.equal(L('omah'), 'ꦎꦩꦃ');
  assert.equal(L('buku'), 'ꦧꦸꦏꦸ');
  assert.equal(L('anak'), 'ꦄꦤꦏ꧀');
});
test('pasangan clusters', () => {
  assert.equal(L('bangsa'), 'ꦧꦁꦱ');
  assert.equal(L('krama'), 'ꦏꦿꦩ');
  assert.equal(L('sri'), 'ꦱꦿꦶ');
  assert.equal(L('kya'), 'ꦏꦾ');
  assert.equal(L('krêta'), 'ꦏꦽꦠ');
  assert.equal(L('aksara'), 'ꦄꦏ꧀ꦱꦫ');
});
test('standalone vowels, digits, punctuation', () => {
  assert.equal(L('ibu'), 'ꦆꦧꦸ');
  assert.equal(L('2026'), '꧒꧐꧒꧖');
  assert.equal(L('sugeng rawuh.'), 'ꦱꦸꦒꦺꦁ ꦫꦮꦸꦃ꧉');
});
test('murda capitals', () => {
  assert.equal(L('Solo'), 'ꦯꦺꦴꦭꦺꦴ');
  assert.equal(L('Solo', { murda: false }), 'ꦱꦺꦴꦭꦺꦴ');
});
test('reverse', () => {
  assert.equal(J('ꦲꦤꦕꦫꦏ'), 'hanacaraka');
  assert.equal(J('ꦩꦔꦤ꧀'), 'mangan');
  assert.equal(J('ꦱꦺꦴꦠꦺꦴ'), 'soto');
  assert.equal(J('ꦧꦁꦱ'), 'bangsa');
  assert.equal(J('ꦏꦿꦩ'), 'krama');
  assert.equal(J('꧒꧐꧒꧖'), '2026');
});
test('roundtrip', () => {
  for (const w of ['hanacaraka','mangan','pasar','krama','aksara jawa','sugeng enjing','maturnuwun'])
    assert.equal(J(L(w)), w);
});
