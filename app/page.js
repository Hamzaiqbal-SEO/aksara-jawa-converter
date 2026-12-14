'use client';
import { useMemo, useRef, useState } from 'react';
import { latinToJavanese, javaneseToLatin, HANACARAKA } from '../lib/transliterate.mjs';

const SIGNS = [['ꦶ','i'],['ꦸ','u'],['ꦺ','e'],['ꦺꦴ','o'],['ꦼ','ê'],['ꦁ','-ng'],['ꦂ','-r'],['ꦃ','-h'],
 ['꧀','pangkon'],['ꦿ','-r-'],['ꦾ','-y-'],['ꦽ','-re'],['ꦄ','a'],['ꦆ','i'],['ꦈ','u'],['ꦌ','e'],['ꦎ','o'],
 ['꧐','0'],['꧑','1'],['꧒','2'],['꧓','3'],['꧔','4'],['꧕','5'],['꧖','6'],['꧗','7'],['꧘','8'],['꧙','9'],
 ['꧈',','],['꧉','.'],[' ','spasi']];
const EXAMPLES = ['sugeng enjing','maturnuwun','aksara jawa','hana caraka data sawala','padha jayanya maga bathanga','sinau basa jawa','tulung menungsa','2026'];
const FAQ = [
 ['Apa itu aksara Jawa?', 'Aksara Jawa atau Hanacaraka adalah sistem tulisan tradisional bahasa Jawa. Dua puluh aksara nglegena (ha na ca ra ka dan seterusnya) masing-masing berbunyi konsonan + a, lalu diubah dengan sandhangan untuk bunyi vokal lain.'],
 ['Bagaimana cara menulis huruf e pepet?', 'Gunakan ê atau ə untuk bunyi pepet (ꦼ), misalnya sêga. Huruf e biasa dibaca taling (ꦺ), misalnya sate.'],
 ['Apa itu pasangan dan pangkon?', 'Pasangan adalah bentuk aksara yang mengikuti konsonan mati di tengah kata, misalnya bangsa (ꦧꦁꦱ). Pangkon (꧀) mematikan bunyi a pada konsonan akhir, misalnya mangan (ꦩꦔꦤ꧀). Akhiran -ng, -r, dan -h memakai cecak, layar, dan wignyan.'],
 ['Apa itu aksara murda?', 'Aksara murda adalah bentuk khusus untuk nama orang, tempat, dan hal yang dihormati, mirip huruf kapital. Aktifkan pilihan aksara murda lalu tulis huruf pertama dengan kapital, misalnya Solo.'],
 ['Apakah hasil bisa disalin atau diunduh?', 'Bisa. Tekan tombol Salin untuk menyalin teks aksara Jawa, atau Unduh PNG untuk menyimpan hasilnya sebagai gambar.'],
];

export default function Page() {
  const [dir, setDir] = useState('l2j');
  const [input, setInput] = useState('sugeng rawuh');
  const [murda, setMurda] = useState(true);
  const [showKb, setShowKb] = useState(false);
  const [copied, setCopied] = useState(false);
  const taRef = useRef(null);
  const output = useMemo(() => dir === 'l2j' ? latinToJavanese(input, { murda }) : javaneseToLatin(input), [input, dir, murda]);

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
      <h1>Translate Aksara Jawa Online</h1>
      <p>Konverter tulisan Latin ke aksara Jawa (Hanacaraka) dan sebaliknya, gratis dan langsung.</p>
      <p className="jawa" style={{fontSize:'1.5rem',marginTop:10}}>ꦲꦤꦕꦫꦏ ꦢꦠꦱꦮꦭ</p>
    </header>
    <main>
      <section className="card" aria-label="Konverter aksara Jawa">
        <div className="tabs">
          <button className={dir==='l2j'?'active':''} onClick={()=>setDir('l2j')}>Latin → Aksara Jawa</button>
          <button className={dir==='j2l'?'active':''} onClick={()=>setDir('j2l')}>Aksara Jawa → Latin</button>
          <button onClick={swap}>⇄ Tukar</button>
        </div>
        <label htmlFor="in">{dir==='l2j' ? 'Tulis teks Latin di sini (gunakan ê untuk pepet)' : 'Tulis atau tempel aksara Jawa di sini'}</label>
        <textarea id="in" ref={taRef} value={input} onChange={e=>setInput(e.target.value)}
          className={dir==='j2l'?'jawa':''} style={dir==='j2l'?{fontSize:'1.5rem'}:{}} placeholder="Contoh: sugeng enjing" />
        <div className="row">
          <label><input type="checkbox" checked={murda} onChange={e=>setMurda(e.target.checked)} /> Aksara murda untuk huruf kapital</label>
          <button onClick={()=>setShowKb(!showKb)}>{showKb?'Sembunyikan':'Tampilkan'} keyboard aksara Jawa</button>
          <button onClick={()=>setInput('')}>Bersihkan</button>
        </div>
        {showKb && <div className="kb">
          {HANACARAKA.map(([n,g])=><button key={n} onClick={()=>insert(g)}>{g}<small>{n}</small></button>)}
          {SIGNS.map(([g,n])=><button key={n+g} onClick={()=>insert(g)}>{g===' '?'\u00a0':g}<small>{n}</small></button>)}
          <button onClick={()=>setInput(input.slice(0,-1))}>⌫<small>hapus</small></button>
        </div>}
        <h2 style={{marginTop:18}}>Hasil</h2>
        <div className={'output '+(dir==='l2j'?'jawa':'latin')} aria-live="polite">{output || '…'}</div>
        <div className="row">
          <button onClick={copy}>{copied?'Tersalin ✓':'Salin hasil'}</button>
          <button onClick={downloadPng}>Unduh PNG</button>
        </div>
      </section>

      <section className="card">
        <h2>Contoh kalimat</h2>
        {EXAMPLES.map(e=><div className="ex" key={e}><span>{e}</span><span className="jawa" style={{fontSize:'1.4rem'}}>{latinToJavanese(e)}</span></div>)}
      </section>

      <section className="card">
        <h2>Tabel Hanacaraka: 20 aksara nglegena</h2>
        <p>Urutan hanacaraka dibaca: hana caraka data sawala, padha jayanya maga bathanga.</p>
        <div className="chart">{HANACARAKA.map(([n,g])=><div key={n}><div className="g">{g}</div><div>{n}</div></div>)}</div>
      </section>

      <section className="card">
        <h2>Pertanyaan yang sering diajukan</h2>
        {FAQ.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
    </main>
    <footer>Konverter aksara Jawa gratis untuk belajar dan tugas sekolah. Periksa kembali hasil untuk nama resmi.</footer>
  </>);
}
