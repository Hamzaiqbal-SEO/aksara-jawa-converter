'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { latinToJavanese, javaneseToLatin, HANACARAKA } from '../lib/transliterate.mjs';
import Link from 'next/link';
import { NAV } from './ui';

const SIGNS = [['ꦶ','i'],['ꦸ','u'],['ꦺ','e'],['ꦺꦴ','o'],['ꦼ','ê'],['ꦁ','-ng'],['ꦂ','-r'],['ꦃ','-h'],
 ['꧀','pangkon'],['ꦿ','-r-'],['ꦾ','-y-'],['ꦽ','-re'],['ꦄ','a'],['ꦆ','i'],['ꦈ','u'],['ꦌ','e'],['ꦎ','o'],
 ['꧐','0'],['꧑','1'],['꧒','2'],['꧓','3'],['꧔','4'],['꧕','5'],['꧖','6'],['꧗','7'],['꧘','8'],['꧙','9'],
 ['꧈',','],['꧉','.'],[' ','space']];
const EXAMPLES = ['sugeng enjing','maturnuwun','aksara jawa','hana caraka data sawala','padha jayanya maga bathanga','sinau basa jawa','tulung menungsa','2026'];
const EXAMPLE_GLOSS_EN = {
  'sugeng enjing': 'good morning',
  'maturnuwun': 'thank you',
  'aksara jawa': 'Javanese script',
  'hana caraka data sawala': 'hanacaraka pangram, part 1',
  'padha jayanya maga bathanga': 'hanacaraka pangram, part 2',
  'sinau basa jawa': 'learning the Javanese language',
  'tulung menungsa': 'helping people',
};

const STRINGS = {
  id: {
    title: 'Translate Aksara Jawa Online',
    subtitle: 'Konverter tulisan Latin ke aksara Jawa (Hanacaraka) dan sebaliknya, gratis dan langsung.',
    converterLabel: 'Konverter aksara Jawa',
    latinToJawa: 'Latin → Aksara Jawa',
    jawaToLatin: 'Aksara Jawa → Latin',
    swap: '⇄ Tukar',
    inputLabelL2J: 'Tulis teks Latin di sini (gunakan ê untuk pepet)',
    inputLabelJ2L: 'Tulis atau tempel aksara Jawa di sini',
    placeholder: 'Contoh: sugeng enjing',
    murda: 'Aksara murda untuk huruf kapital',
    showKb: 'Tampilkan keyboard aksara Jawa',
    hideKb: 'Sembunyikan keyboard aksara Jawa',
    clear: 'Bersihkan',
    delete: 'hapus',
    space: 'spasi',
    result: 'Hasil',
    copy: 'Salin hasil',
    copied: 'Tersalin ✓',
    downloadPng: 'Unduh PNG',
    examples: 'Contoh kalimat',
    chartTitle: 'Tabel Hanacaraka: 20 aksara nglegena',
    chartIntro: 'Urutan hanacaraka dibaca: hana caraka data sawala, padha jayanya maga bathanga.',
    faqTitle: 'Pertanyaan yang sering diajukan',
    footer: 'Konverter aksara Jawa gratis untuk belajar dan tugas sekolah. Periksa kembali hasil untuk nama resmi.',
    langLabel: 'Bahasa / Language',
    faq: [
      ['Apa itu aksara Jawa?', 'Aksara Jawa atau Hanacaraka adalah sistem tulisan tradisional bahasa Jawa. Dua puluh aksara nglegena (ha na ca ra ka dan seterusnya) masing-masing berbunyi konsonan + a, lalu diubah dengan sandhangan untuk bunyi vokal lain.'],
      ['Bagaimana cara menulis huruf e pepet?', 'Gunakan ê atau ə untuk bunyi pepet (ꦼ), misalnya sêga. Huruf e biasa dibaca taling (ꦺ), misalnya sate.'],
      ['Apa itu pasangan dan pangkon?', 'Pasangan adalah bentuk aksara yang mengikuti konsonan mati di tengah kata, misalnya bangsa (ꦧꦁꦱ). Pangkon (꧀) mematikan bunyi a pada konsonan akhir, misalnya mangan (ꦩꦔꦤ꧀). Akhiran -ng, -r, dan -h memakai cecak, layar, dan wignyan.'],
      ['Apa itu aksara murda?', 'Aksara murda adalah bentuk khusus untuk nama orang, tempat, dan hal yang dihormati, mirip huruf kapital. Aktifkan pilihan aksara murda lalu tulis huruf pertama dengan kapital, misalnya Solo.'],
      ['Apakah hasil bisa disalin atau diunduh?', 'Bisa. Tekan tombol Salin untuk menyalin teks aksara Jawa, atau Unduh PNG untuk menyimpan hasilnya sebagai gambar.'],
    ],
  },
  en: {
    title: 'Javanese Script Translator Online',
    subtitle: 'Convert Latin text to Javanese script (Hanacaraka) and back, free and instant.',
    converterLabel: 'Javanese script converter',
    latinToJawa: 'Latin → Javanese Script',
    jawaToLatin: 'Javanese Script → Latin',
    swap: '⇄ Swap',
    inputLabelL2J: 'Type Latin text here (use ê for the pepet sound)',
    inputLabelJ2L: 'Type or paste Javanese script here',
    placeholder: 'Example: sugeng enjing (good morning)',
    murda: 'Aksara murda for capital letters',
    showKb: 'Show Javanese script keyboard',
    hideKb: 'Hide Javanese script keyboard',
    clear: 'Clear',
    delete: 'delete',
    space: 'space',
    result: 'Result',
    copy: 'Copy result',
    copied: 'Copied ✓',
    downloadPng: 'Download PNG',
    examples: 'Example sentences',
    chartTitle: 'Hanacaraka Chart: the 20 nglegena letters',
    chartIntro: 'The hanacaraka order reads: hana caraka data sawala, padha jayanya maga bathanga.',
    faqTitle: 'Frequently asked questions',
    footer: 'A free Javanese script converter for learning and schoolwork. Double-check results for official names.',
    langLabel: 'Language / Bahasa',
    faq: [
      ['What is Javanese script?', 'Javanese script, also called Hanacaraka, is the traditional writing system of the Javanese language. Its twenty nglegena letters (ha na ca ra ka and so on) each sound like a consonant plus "a", and sandhangan vowel signs change that vowel sound.'],
      ['How do I write the pepet "e" sound?', 'Use ê or ə for the pepet sound (ꦼ), for example sêga. A plain e is read as taling (ꦺ), for example sate.'],
      ['What are pasangan and pangkon?', 'Pasangan is the subjoined letter form that follows a dead consonant inside a word, for example bangsa (ꦧꦁꦱ). Pangkon (꧀) silences the "a" of a final consonant, for example mangan (ꦩꦔꦤ꧀). Final -ng, -r, and -h use cecak, layar, and wignyan.'],
      ['What is aksara murda?', 'Aksara murda are special letter forms for names of people, places, and respected things, similar to capital letters. Turn on the aksara murda option and capitalise the first letter, for example Solo.'],
      ['Can I copy or download the result?', 'Yes. Press Copy result to copy the Javanese script text, or Download PNG to save the result as an image.'],
    ],
  },
};

export default function Page() {
  const [lang, setLang] = useState('id');
  const [dir, setDir] = useState('l2j');
  const [input, setInput] = useState('sugeng rawuh');
  const [murda, setMurda] = useState(true);
  const [showKb, setShowKb] = useState(false);
  const [copied, setCopied] = useState(false);
  const taRef = useRef(null);
  const t = STRINGS[lang];
  const output = useMemo(() => dir === 'l2j' ? latinToJavanese(input, { murda }) : javaneseToLatin(input), [input, dir, murda]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('aksara-jawa-lang');
      if (saved === 'en' || saved === 'id') setLang(saved);
    } catch (e) { /* storage unavailable, keep Indonesian default */ }
  }, []);

  const changeLang = (next) => {
    setLang(next);
    try { window.localStorage.setItem('aksara-jawa-lang', next); } catch (e) { /* ignore */ }
    if (typeof document !== 'undefined') document.documentElement.lang = next;
  };

  const swap = () => { setInput(output); setDir(dir === 'l2j' ? 'j2l' : 'l2j'); };
  const copy = async () => { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const downloadPng = async () => {
    await document.fonts.load('64px "Noto Sans Javanese"');
    const lines = output.split('\n'); const fs = 64, pad = 48, lh = fs * 1.8;
    const c = document.createElement('canvas'); const x = c.getContext('2d');
    x.font = `${fs}px "Noto Sans Javanese"`;
    c.width = Math.max(480, ...lines.map(l => x.measureText(l).width)) + pad * 2;
    c.height = lines.length * lh + pad * 2;
    const g = c.getContext('2d'); g.fillStyle = '#fffdf7'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#262019'; g.font = `${fs}px "Noto Sans Javanese"`; g.textBaseline = 'top';
    lines.forEach((l, i) => g.fillText(l, pad, pad + i * lh));
    const a = document.createElement('a'); a.download = 'aksara-jawa.png'; a.href = c.toDataURL('image/png'); a.click();
  };
  const insert = (s) => { const ta = taRef.current; const st = ta.selectionStart ?? input.length;
    setInput(input.slice(0, st) + s + input.slice(ta.selectionEnd ?? st)); ta.focus(); };

  return (<>
    <header>
      <div className="lang-switch" role="group" aria-label={t.langLabel}>
        <button type="button" className={lang === 'id' ? 'active' : ''} aria-pressed={lang === 'id'} onClick={() => changeLang('id')}>ID</button>
        <button type="button" className={lang === 'en' ? 'active' : ''} aria-pressed={lang === 'en'} onClick={() => changeLang('en')}>EN</button>
      </div>
      <h1>{t.title}</h1>
      <p>{t.subtitle}</p>
      <p className="jawa" style={{fontSize:'1.5rem',marginTop:10}}>ꦲꦤꦕꦫꦏ ꦢꦠꦱꦮꦭ</p>
      <nav className="sitenav" aria-label="Tools">{NAV.map(([href,id,en])=><Link key={href} href={href}>{lang==='en'?en:id}</Link>)}</nav>
    </header>
    <main>
      <section className="card" aria-label={t.converterLabel}>
        <div className="tabs">
          <button className={dir==='l2j'?'active':''} onClick={()=>setDir('l2j')}>{t.latinToJawa}</button>
          <button className={dir==='j2l'?'active':''} onClick={()=>setDir('j2l')}>{t.jawaToLatin}</button>
          <button onClick={swap}>{t.swap}</button>
        </div>
        <label htmlFor="in">{dir==='l2j' ? t.inputLabelL2J : t.inputLabelJ2L}</label>
        <textarea id="in" ref={taRef} value={input} onChange={e=>setInput(e.target.value)}
          className={dir==='j2l'?'jawa':''} style={dir==='j2l'?{fontSize:'1.5rem'}:{}} placeholder={t.placeholder} />
        <div className="row">
          <label><input type="checkbox" checked={murda} onChange={e=>setMurda(e.target.checked)} /> {t.murda}</label>
          <button onClick={()=>setShowKb(!showKb)}>{showKb ? t.hideKb : t.showKb}</button>
          <button onClick={()=>setInput('')}>{t.clear}</button>
        </div>
        {showKb && <div className="kb">
          {HANACARAKA.map(([n,g])=><button key={n} onClick={()=>insert(g)}>{g}<small>{n}</small></button>)}
          {SIGNS.map(([g,n])=><button key={n+g} onClick={()=>insert(g)}>{g===' '?'\u00a0':g}<small>{n==='space' ? t.space : n}</small></button>)}
          <button onClick={()=>setInput(input.slice(0,-1))}>⌫<small>{t.delete}</small></button>
        </div>}
        <h2 style={{marginTop:18}}>{t.result}</h2>
        <div className={'output '+(dir==='l2j'?'jawa':'latin')} aria-live="polite">{output || '…'}</div>
        <div className="row">
          <button onClick={copy}>{copied ? t.copied : t.copy}</button>
          <button onClick={downloadPng}>{t.downloadPng}</button>
        </div>
      </section>

      <section className="card">
        <h2>{t.examples}</h2>
        {EXAMPLES.map(e=><div className="ex" key={e}><span>{e}{lang==='en' && EXAMPLE_GLOSS_EN[e] ? ` (${EXAMPLE_GLOSS_EN[e]})` : ''}</span><span className="jawa" style={{fontSize:'1.4rem'}}>{latinToJavanese(e)}</span></div>)}
      </section>

      <section className="card">
        <h2>{t.chartTitle}</h2>
        <p>{t.chartIntro}</p>
        <div className="chart">{HANACARAKA.map(([n,g])=><div key={n}><div className="g">{g}</div><div>{n}</div></div>)}</div>
      </section>

      <section className="card">
        <h2>{t.faqTitle}</h2>
        {t.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
    </main>
    <footer>{t.footer}</footer>
  </>);
}
