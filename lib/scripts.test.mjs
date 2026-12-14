import test from 'node:test'; import assert from 'node:assert';
import { latinToSunda, sundaToLatin, latinToBali, baliToLatin } from './scripts.mjs';

test('sunda basic + vowels', ()=>{
  assert.equal(latinToSunda('ka'), 'ᮊ');
  assert.equal(latinToSunda('sunda'), 'ᮞᮥᮔ᮫ᮓ'); // sa+u, na virama pasangan da
  assert.equal(latinToSunda('bandung'), 'ᮘᮔ᮫ᮓᮥᮀ'); // final ng panyecek
  assert.equal(latinToSunda('bageur'), 'ᮘᮌᮩᮁ'); // eu paneuleung, final r panglayar
  assert.equal(latinToSunda('séhat'), 'ᮞᮦᮠᮒ᮪'); // é panaelaeng, final t pamaeeh
  assert.equal(latinToSunda('2026'), '᮲᮰᮲᮶');
});
test('sunda medial + reverse roundtrip', ()=>{
  assert.equal(latinToSunda('kriya'), 'ᮊᮢᮤᮚ'); // panyakra
  for(const w of ['sunda','bandung','bageur','wilujeng','hatur nuhun'])
    assert.equal(sundaToLatin(latinToSunda(w)), w, w);
});
test('bali basic + finals', ()=>{
  assert.equal(latinToBali('ka'), 'ᬓ');
  assert.equal(latinToBali('bali'), 'ᬩᬮᬶ');
  assert.equal(latinToBali('om'), 'ᬑᬫ᭄');
  assert.equal(latinToBali('denpasar'), 'ᬤᬾᬦ᭄ᬧᬲᬃ'); // final r surang
  assert.equal(latinToBali('2026'), '᭒᭐᭒᭖');
});
test('bali cluster pasangan + reverse roundtrip', ()=>{
  assert.equal(latinToBali('aksara'), 'ᬅᬓ᭄ᬲᬭ');
  for(const w of ['bali','aksara','denpasar','suksma','rahajeng'])
    assert.equal(baliToLatin(latinToBali(w)), w, w);
});
