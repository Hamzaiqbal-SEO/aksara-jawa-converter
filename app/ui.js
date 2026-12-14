'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { latinToJavanese, javaneseToLatin, HANACARAKA } from '../lib/transliterate.mjs';
import { latinToSunda, sundaToLatin, SUNDA_CHART, SUNDA_VOWELS, latinToBali, baliToLatin, BALI_CHART, BALI_VOWELS } from '../lib/scripts.mjs';

export const NAV = [
  ['/', 'Translate Aksara Jawa', 'Javanese Translator'],
  ['/aksara-jawa-ke-latin/', 'Aksara Jawa ke Latin', 'Javanese to Latin'],
  ['/keyboard-aksara-jawa/', 'Keyboard Aksara Jawa', 'Javanese Keyboard'],
  ['/pasangan-aksara-jawa/', 'Pasangan Aksara Jawa', 'Pasangan Chart'],
  ['/sandhangan-aksara-jawa/', 'Sandhangan Aksara Jawa', 'Sandhangan Chart'],
  ['/kaligrafi-aksara-jawa/', 'Kaligrafi Aksara Jawa', 'Javanese Calligraphy'],
  ['/translate-foto-aksara-jawa/', 'Translate Foto Aksara Jawa', 'Photo Translator'],
  ['/aksara-sunda/', 'Translate Aksara Sunda', 'Sundanese Translator'],
  ['/aksara-bali/', 'Translate Aksara Bali', 'Balinese Translator'],
];

export function useLang(){
  const [lang,setLang]=useState('id');
  useEffect(()=>{ try{ const s=window.localStorage.getItem('aksara-jawa-lang'); if(s==='en'||s==='id') setLang(s);}catch(e){} },[]);
  const changeLang=(n)=>{ setLang(n); try{window.localStorage.setItem('aksara-jawa-lang',n);}catch(e){} document.documentElement.lang=n; };
  return [lang,changeLang];
}

export function Shell({lang,changeLang,title,subtitle,script,children,footer}){
  return (<>
    <header>
      <div className="lang-switch" role="group" aria-label="Bahasa / Language">
        <button type="button" className={lang==='id'?'active':''} aria-pressed={lang==='id'} onClick={()=>changeLang('id')}>ID</button>
        <button type="button" className={lang==='en'?'active':''} aria-pressed={lang==='en'} onClick={()=>changeLang('en')}>EN</button>
      </div>
      <h1>{title}</h1><p>{subtitle}</p>
      {script && <p className="scriptline">{script}</p>}
      <nav className="sitenav" aria-label="Tools">
        {NAV.map(([href,id,en])=><Link key={href} href={href}>{lang==='en'?en:id}</Link>)}
      </nav>
    </header>
    <main>{children}</main>
    <footer>{footer || (lang==='en'?'Free script tools for learning and schoolwork. Double-check results for official names.':'Alat aksara gratis untuk belajar dan tugas sekolah. Periksa kembali hasil untuk nama resmi.')}</footer>
  </>);
}

export function Faq({lang,items}){
  return <section className="card"><h2>{lang==='en'?'Frequently asked questions':'Pertanyaan yang sering diajukan'}</h2>
    {items.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>;
}

export function Chart({items,cls}){
  return <div className="chart">{items.map(([n,g])=><div key={n+g}><div className={'g '+(cls||'jawa')}>{g}</div><div>{n}</div></div>)}</div>;
}

const JAWA_SIGNS=[['ꦶ','i'],['ꦸ','u'],['ꦺ','e'],['ꦺꦴ','o'],['ꦼ','ê'],['ꦁ','-ng'],['ꦂ','-r'],['ꦃ','-h'],
 ['꧀','pangkon'],['ꦿ','-r-'],['ꦾ','-y-'],['ꦽ','-re'],['ꦄ','a'],['ꦆ','i'],['ꦈ','u'],['ꦌ','e'],['ꦎ','o'],
 ['꧐','0'],['꧑','1'],['꧒','2'],['꧓','3'],['꧔','4'],['꧕','5'],['꧖','6'],['꧗','7'],['꧘','8'],['꧙','9'],['꧈',','],['꧉','.'],[' ','space']];

export function JawaKeyboard({onInsert,onDelete,lang}){
  return <div className="kb jawa">
    {HANACARAKA.map(([n,g])=><button key={n} type="button" onClick={()=>onInsert(g)}>{g}<small>{n}</small></button>)}
    {JAWA_SIGNS.map(([g,n])=><button key={n+g} type="button" onClick={()=>onInsert(g)}>{g===' '?'\u00a0':g}<small>{n==='space'?(lang==='en'?'space':'spasi'):n}</small></button>)}
    <button type="button" onClick={onDelete}>⌫<small>{lang==='en'?'delete':'hapus'}</small></button>
  </div>;
}

export async function downloadPng(text,font,filename,style={}){
  await document.fonts.load(`64px "${font}"`);
  const lines=text.split('\n'), fs=style.fs||64, pad=56, lh=fs*1.8;
  const c=document.createElement('canvas'); const x=c.getContext('2d');
  x.font=`${style.weight||400} ${fs}px "${font}"`;
  c.width=Math.max(560,...lines.map(l=>x.measureText(l).width))+pad*2;
  c.height=lines.length*lh+pad*2;
  const g=c.getContext('2d');
  g.fillStyle=style.bg||'#fffdf7'; g.fillRect(0,0,c.width,c.height);
  if(style.border){ g.strokeStyle=style.fg||'#8a5a2b'; g.lineWidth=6; g.strokeRect(18,18,c.width-36,c.height-36);
    g.lineWidth=2; g.strokeRect(34,34,c.width-68,c.height-68); }
  g.fillStyle=style.fg||'#262019'; g.font=`${style.weight||400} ${fs}px "${font}"`;
  g.textBaseline='top'; g.textAlign=style.center?'center':'left';
  lines.forEach((l,i)=>g.fillText(l,style.center?c.width/2:pad,pad+i*lh));
  const a=document.createElement('a'); a.download=filename; a.href=c.toDataURL('image/png'); a.click();
}

export function CopyBtn({text,lang}){
  const [ok,setOk]=useState(false);
  return <button type="button" onClick={async()=>{await navigator.clipboard.writeText(text);setOk(true);setTimeout(()=>setOk(false),1500);}}>
    {ok?(lang==='en'?'Copied ✓':'Tersalin ✓'):(lang==='en'?'Copy result':'Salin hasil')}</button>;
}

/* ---------- 1. Reverse converter ---------- */
export function ReverseTool(){
  const [lang,changeLang]=useLang();
  const [input,setInput]=useState('ꦱꦸꦒꦼꦁ ꦫꦮꦸꦃ');
  const output=useMemo(()=>javaneseToLatin(input),[input]);
  const taRef=useRef(null);
  const insert=s=>{const ta=taRef.current,st=ta.selectionStart??input.length;
    setInput(input.slice(0,st)+s+input.slice(ta.selectionEnd??st));ta.focus();};
  const t=lang==='en'?{
    title:'Javanese Script to Latin Translator',sub:'Paste or type Javanese script (Hanacaraka) and read it in Latin letters instantly.',
    label:'Type or paste Javanese script here',result:'Latin result',clear:'Clear',
    ex:'Examples',faq:[['How do I read Javanese script in Latin?','Paste the script into the box and the Latin reading appears instantly, including pasangan, sandhangan, cecak, layar, and wignyan.'],
    ['Can I type the script without a Javanese keyboard?','Yes, use the virtual keyboard under the box. Every nglegena letter and sign is there.'],
    ['Why does ê appear in the result?','Ê marks the pepet sound so it is not confused with the taling e sound.']]}
  :{title:'Translate Aksara Jawa ke Latin',sub:'Tempel atau ketik aksara Jawa (Hanacaraka) dan baca hasilnya dalam huruf Latin secara langsung.',
    label:'Ketik atau tempel aksara Jawa di sini',result:'Hasil Latin',clear:'Bersihkan',
    ex:'Contoh',faq:[['Bagaimana cara membaca aksara Jawa ke Latin?','Tempel aksara Jawa ke kotak, hasil Latin langsung muncul, termasuk pasangan, sandhangan, cecak, layar, dan wignyan.'],
    ['Bisakah mengetik tanpa keyboard aksara Jawa?','Bisa, gunakan keyboard virtual di bawah kotak. Semua aksara nglegena dan sandhangan tersedia.'],
    ['Mengapa hasil memakai huruf ê?','Ê menandai bunyi pepet agar tidak tertukar dengan bunyi e taling.']]};
  const examples=['ꦱꦸꦒꦼꦁ ꦲꦺꦚ꧀ꦗꦶꦁ','ꦩꦠꦸꦂꦤꦸꦮꦸꦤ꧀','ꦲꦏ꧀ꦱꦫ ꦗꦮ','ꦧꦁꦱ'];
  return <Shell lang={lang} changeLang={changeLang} title={t.title} subtitle={t.sub} script="ꦲꦏ꧀ꦱꦫ ꦗꦮ ꦏꦺ ꦭꦠꦶꦤ꧀">
    <section className="card">
      <label htmlFor="in">{t.label}</label>
      <textarea id="in" ref={taRef} value={input} onChange={e=>setInput(e.target.value)} className="jawa" style={{fontSize:'1.5rem'}} />
      <JawaKeyboard lang={lang} onInsert={insert} onDelete={()=>setInput(input.slice(0,-1))} />
      <div className="row"><button type="button" onClick={()=>setInput('')}>{t.clear}</button></div>
      <h2 style={{marginTop:18}}>{t.result}</h2>
      <div className="output latin" aria-live="polite">{output||'…'}</div>
      <div className="row"><CopyBtn text={output} lang={lang} /></div>
    </section>
    <section className="card"><h2>{t.ex}</h2>
      {examples.map(e=><div className="ex" key={e}><button type="button" className="jawa" style={{fontSize:'1.3rem'}} onClick={()=>setInput(e)}>{e}</button><span>{javaneseToLatin(e)}</span></div>)}
    </section>
    <Faq lang={lang} items={t.faq} />
  </Shell>;
}

/* ---------- 2. Keyboard page ---------- */
export function KeyboardTool(){
  const [lang,changeLang]=useLang();
  const [input,setInput]=useState('');
  const latin=useMemo(()=>javaneseToLatin(input),[input]);
  const taRef=useRef(null);
  const insert=s=>{const ta=taRef.current,st=ta.selectionStart??input.length;
    setInput(input.slice(0,st)+s+input.slice(ta.selectionEnd??st));ta.focus();};
  const t=lang==='en'?{title:'Javanese Script Keyboard Online',sub:'Type Hanacaraka with the virtual keyboard, see the Latin reading, then copy or download PNG.',
    label:'Your Javanese script text',reading:'Latin reading',clear:'Clear',png:'Download PNG',
    faq:[['Do I need to install anything?','No. This keyboard runs in your browser on phone and computer, nothing to install.'],
    ['How do I write pasangan?','Type the dead consonant, press pangkon, then the next letter. Example: ba + cecak + sa gives bangsa.'],
    ['Can I use the result in my homework?','Yes, copy the text or download it as a PNG image.']]}
  :{title:'Keyboard Aksara Jawa Online',sub:'Ketik Hanacaraka dengan keyboard virtual, lihat bacaan Latinnya, lalu salin atau unduh PNG.',
    label:'Teks aksara Jawa kamu',reading:'Bacaan Latin',clear:'Bersihkan',png:'Unduh PNG',
    faq:[['Apakah perlu memasang aplikasi?','Tidak. Keyboard ini berjalan di browser HP dan komputer, tanpa instalasi.'],
    ['Bagaimana cara menulis pasangan?','Ketik konsonan mati, tekan pangkon, lalu aksara berikutnya. Contoh: ba + cecak + sa menjadi bangsa.'],
    ['Bisakah hasilnya dipakai untuk tugas?','Bisa, salin teksnya atau unduh sebagai gambar PNG.']]};
  return <Shell lang={lang} changeLang={changeLang} title={t.title} subtitle={t.sub} script="ꦏꦺꦪ꧀ꦧꦺꦴꦂꦢ꧀">
    <section className="card">
      <label htmlFor="in">{t.label}</label>
      <textarea id="in" ref={taRef} value={input} onChange={e=>setInput(e.target.value)} className="jawa" style={{fontSize:'1.6rem'}} placeholder="ꦲꦤꦕꦫꦏ" />
      <JawaKeyboard lang={lang} onInsert={insert} onDelete={()=>setInput(input.slice(0,-1))} />
      <div className="row"><button type="button" onClick={()=>setInput('')}>{t.clear}</button>
        <CopyBtn text={input} lang={lang} />
        <button type="button" onClick={()=>downloadPng(input||'ꦲꦤꦕꦫꦏ','Noto Sans Javanese','keyboard-aksara-jawa.png')}>{t.png}</button></div>
      <h2 style={{marginTop:18}}>{t.reading}</h2>
      <div className="output latin" aria-live="polite">{latin||'…'}</div>
    </section>
    <Faq lang={lang} items={t.faq} />
  </Shell>;
}

/* ---------- 3 & 4. Charts ---------- */
const PASANGAN_EX=[['bangsa','ꦧꦁꦱ'],['mangan','ꦩꦔꦤ꧀'],['aksara','ꦲꦏ꧀ꦱꦫ'],['tulung','ꦠꦸꦭꦸꦁ'],['sinau','ꦱꦶꦤꦲꦸ'],['kriya','ꦏꦿꦶꦪ']];
export function PasanganTool(){
  const [lang,changeLang]=useLang();
  const t=lang==='en'?{title:'Pasangan Aksara Jawa Chart',sub:'The complete pasangan (subjoined) forms of the 20 Hanacaraka letters, with examples.',
    intro:'Pasangan is the form a letter takes after a dead consonant inside a word. In Unicode it is written with pangkon (꧀) before the letter, and the font stacks it automatically.',
    chart:'Pasangan chart',ex:'Example words',try:'Try it: type Latin, see pasangan form',
    faq:[['What is pasangan?','Pasangan is the subjoined form used when a consonant follows a dead consonant, for example the sa in bangsa.'],
    ['When do I use pangkon instead?','Pangkon ends a word or syllable with a dead consonant, for example mangan. Inside a word, the next letter becomes pasangan.'],
    ['What about final -ng, -r, -h?','They use cecak (ꦁ), layar (ꦂ), and wignyan (ꦃ), not pasangan nga, ra, ha.']]}
  :{title:'Pasangan Aksara Jawa Lengkap',sub:'Tabel lengkap pasangan 20 aksara Hanacaraka beserta contoh kata.',
    intro:'Pasangan adalah bentuk aksara setelah konsonan mati di tengah kata. Dalam Unicode ditulis dengan pangkon (꧀) sebelum aksara, dan font menyusunnya otomatis.',
    chart:'Tabel pasangan',ex:'Contoh kata',try:'Coba: ketik Latin, lihat bentuk pasangannya',
    faq:[['Apa itu pasangan?','Pasangan adalah bentuk aksara yang mengikuti konsonan mati di tengah kata, misalnya sa pada kata bangsa.'],
    ['Kapan memakai pangkon?','Pangkon mematikan konsonan di akhir kata, misalnya mangan. Di tengah kata, aksara berikutnya menjadi pasangan.'],
    ['Bagaimana akhiran -ng, -r, -h?','Memakai cecak (ꦁ), layar (ꦂ), dan wignyan (ꦃ), bukan pasangan nga, ra, ha.']]};
  const [input,setInput]=useState('bangsa');
  return <Shell lang={lang} changeLang={changeLang} title={t.title} subtitle={t.sub} script="ꦥꦱꦔꦤ꧀">
    <section className="card"><p>{t.intro}</p><h2>{t.chart}</h2>
      <Chart items={HANACARAKA.map(([n,g])=>['pasangan '+n,'ꦲ꧀'+g])} /></section>
    <section className="card"><h2>{t.ex}</h2>
      {PASANGAN_EX.map(([w,g])=><div className="ex" key={w}><span>{w}</span><span className="jawa" style={{fontSize:'1.4rem'}}>{g}</span></div>)}
      <h2 style={{marginTop:18}}>{t.try}</h2>
      <input className="textin" value={input} onChange={e=>setInput(e.target.value)} aria-label={t.try} />
      <div className="output jawa" aria-live="polite">{latinToJavanese(input)||'…'}</div>
    </section>
    <Faq lang={lang} items={t.faq} />
  </Shell>;
}

const SANDHANGAN=[['wulu','i','ꦏꦶ','ki'],['suku','u','ꦏꦸ','ku'],['taling','e','ꦏꦺ','ke'],['taling tarung','o','ꦏꦺꦴ','ko'],
 ['pepet','ê','ꦏꦼ','kê'],['cecak','-ng','ꦏꦁ','kang'],['layar','-r','ꦏꦂ','kar'],['wignyan','-h','ꦏꦃ','kah'],
 ['cakra','-r-','ꦏꦿ','kra'],['pengkal','-y-','ꦏꦾ','kya'],['keret','-re','ꦏꦽ','krê'],['pangkon','mati','ꦏ꧀','k']];
export function SandhanganTool(){
  const [lang,changeLang]=useLang();
  const t=lang==='en'?{title:'Sandhangan Aksara Jawa Chart',sub:'All Javanese vowel signs and final signs with examples: wulu, suku, taling, pepet, cecak, layar, wignyan.',
    chart:'Sandhangan chart',name:'Name',sound:'Sound',ex:'Example',
    faq:[['What is sandhangan?','Sandhangan are the signs that change the built-in a vowel of a letter, or close a syllable.'],
    ['What is the difference between taling and pepet?','Taling is the e in sate, pepet is the weak e in sêga. On this site type e for taling and ê for pepet.'],
    ['How are final -ng, -r, -h written?','With cecak, layar, and wignyan signs above the previous letter.']]}
  :{title:'Sandhangan Aksara Jawa Lengkap',sub:'Semua sandhangan swara dan panyigeg wanda beserta contoh: wulu, suku, taling, pepet, cecak, layar, wignyan.',
    chart:'Tabel sandhangan',name:'Nama',sound:'Bunyi',ex:'Contoh',
    faq:[['Apa itu sandhangan?','Sandhangan adalah tanda yang mengubah bunyi a bawaan aksara, atau menutup suku kata.'],
    ['Apa beda taling dan pepet?','Taling adalah e pada sate, pepet adalah e lemah pada sêga. Di situs ini ketik e untuk taling dan ê untuk pepet.'],
    ['Bagaimana menulis akhiran -ng, -r, -h?','Dengan tanda cecak, layar, dan wignyan di atas aksara sebelumnya.']]};
  return <Shell lang={lang} changeLang={changeLang} title={t.title} subtitle={t.sub} script="ꦱꦤ꧀ꦝꦔꦤ꧀">
    <section className="card"><h2>{t.chart}</h2>
      <div className="tablewrap"><table><thead><tr><th>{t.name}</th><th>{t.sound}</th><th>{t.ex}</th><th>Latin</th></tr></thead>
      <tbody>{SANDHANGAN.map(([n,s,g,l])=><tr key={n}><td>{n}</td><td>{s}</td><td className="jawa" style={{fontSize:'1.5rem'}}>{g}</td><td>{l}</td></tr>)}</tbody></table></div>
    </section>
    <Faq lang={lang} items={t.faq} />
  </Shell>;
}

/* ---------- 5. Calligraphy ---------- */
const STYLES=[
  {id:'klasik',idn:'Klasik',en:'Classic',bg:'#fffdf7',fg:'#262019',border:true,weight:400},
  {id:'emas',idn:'Emas Hitam',en:'Gold on Black',bg:'#1c1710',fg:'#e8c476',border:true,weight:600},
  {id:'batik',idn:'Batik Cokelat',en:'Batik Brown',bg:'#5b3a22',fg:'#f5e9d5',border:true,weight:400},
  {id:'putih',idn:'Minimal Putih',en:'Minimal White',bg:'#ffffff',fg:'#111111',border:false,weight:600},
  {id:'hijau',idn:'Hijau Daun',en:'Leaf Green',bg:'#eef6ea',fg:'#2e5b34',border:true,weight:400},
  {id:'biru',idn:'Biru Malam',en:'Night Blue',bg:'#16233f',fg:'#dbe7ff',border:true,weight:600},
];
export function KaligrafiTool(){
  const [lang,changeLang]=useLang();
  const [name,setName]=useState('Hamza');
  const [style,setStyle]=useState(STYLES[1]);
  const script=useMemo(()=>latinToJavanese(name),[name]);
  const t=lang==='en'?{title:'Javanese Calligraphy Name Generator',sub:'Turn your name into beautiful Javanese calligraphy and download it as PNG.',
    label:'Your name or text',pick:'Choose a style',png:'Download PNG',
    faq:[['Can I use the design for a profile picture or tattoo?','Yes, download the PNG and use it. For a permanent tattoo, double-check the spelling with a Javanese speaker first.'],
    ['Why does my name look different?','Foreign sounds like f, v, z use cecak telu marks, and capital letters become aksara murda.']]}
  :{title:'Kaligrafi Aksara Jawa: Generator Nama',sub:'Ubah nama kamu menjadi kaligrafi aksara Jawa yang indah dan unduh sebagai PNG.',
    label:'Nama atau teks kamu',pick:'Pilih gaya',png:'Unduh PNG',
    faq:[['Bisakah desain dipakai untuk foto profil atau tato?','Bisa, unduh PNG-nya dan pakai. Untuk tato permanen, periksa ejaannya dulu ke penutur bahasa Jawa.'],
    ['Mengapa nama saya terlihat berbeda?','Bunyi asing seperti f, v, z memakai tanda cecak telu, dan huruf kapital menjadi aksara murda.']]};
  return <Shell lang={lang} changeLang={changeLang} title={t.title} subtitle={t.sub} script="ꦏꦭꦶꦒꦿꦥꦶ">
    <section className="card">
      <label htmlFor="nm">{t.label}</label>
      <input id="nm" className="textin" value={name} onChange={e=>setName(e.target.value)} maxLength={60} />
      <h2 style={{marginTop:16}}>{t.pick}</h2>
      <div className="row">{STYLES.map(s=><button key={s.id} type="button" className={style.id===s.id?'active':''} onClick={()=>setStyle(s)}>{lang==='en'?s.en:s.idn}</button>)}</div>
      <div className="calliprev jawa" style={{background:style.bg,color:style.fg,fontWeight:style.weight,
        border:style.border?`3px double ${style.fg}`:'1px solid #ddd'}} aria-live="polite">{script||'…'}</div>
      <div className="row"><CopyBtn text={script} lang={lang} />
        <button type="button" onClick={()=>downloadPng(script,'Noto Sans Javanese','kaligrafi-aksara-jawa.png',{...style,center:true,fs:84})}>{t.png}</button></div>
    </section>
    <Faq lang={lang} items={t.faq} />
  </Shell>;
}

/* ---------- 6. Photo OCR ---------- */
export function FotoTool(){
  const [lang,changeLang]=useLang();
  const [img,setImg]=useState(null);
  const [status,setStatus]=useState('');
  const [text,setText]=useState('');
  const [busy,setBusy]=useState(false);
  const latin=useMemo(()=>javaneseToLatin(text),[text]);
  const t=lang==='en'?{title:'Translate Javanese Script from Photo',sub:'Upload or photograph Javanese script, extract the text in your browser, and read it in Latin.',
    pick:'Choose photo / take picture',run:'Extract text from photo',extracted:'Extracted script (edit if needed)',result:'Latin result',
    note:'Honest note: photo reading runs fully in your browser with the Javanese OCR model. Clear printed text works best; handwriting and blurry photos may have errors, so always check the extracted text.',
    loading:'Loading OCR engine…',reading:'Reading photo…',done:'Done. Check the extracted text below.',fail:'Could not read this photo. Try a clearer, straight-on image.',
    faq:[['Is my photo uploaded to a server?','No. The OCR runs inside your browser, your photo never leaves your device.'],
    ['What photos work best?','Clear printed Javanese script, straight-on, good light, filling the frame.'],
    ['Can it read handwriting?','Sometimes, but accuracy is much lower. Printed text from books and signs works best.']]}
  :{title:'Translate Foto Aksara Jawa ke Latin',sub:'Unggah atau foto aksara Jawa, ekstrak teksnya di browser, dan baca hasilnya dalam Latin.',
    pick:'Pilih foto / ambil gambar',run:'Ekstrak teks dari foto',extracted:'Aksara hasil ekstraksi (sunting bila perlu)',result:'Hasil Latin',
    note:'Catatan jujur: pembacaan foto berjalan sepenuhnya di browser dengan model OCR aksara Jawa. Teks cetak yang jelas paling akurat; tulisan tangan dan foto buram bisa salah, jadi selalu periksa teks hasil ekstraksi.',
    loading:'Memuat mesin OCR…',reading:'Membaca foto…',done:'Selesai. Periksa teks hasil ekstraksi di bawah.',fail:'Foto ini tidak terbaca. Coba gambar yang lebih jelas dan lurus.',
    faq:[['Apakah foto saya diunggah ke server?','Tidak. OCR berjalan di dalam browser, foto kamu tidak pernah meninggalkan perangkat.'],
    ['Foto seperti apa yang paling akurat?','Aksara Jawa cetak yang jelas, lurus dari depan, cahaya cukup, memenuhi bingkai.'],
    ['Bisakah membaca tulisan tangan?','Kadang bisa, tetapi akurasinya jauh lebih rendah. Teks cetak dari buku dan papan nama paling baik.']]};
  const onFile=e=>{ const f=e.target.files&&e.target.files[0]; if(!f) return;
    setImg(URL.createObjectURL(f)); setText(''); setStatus(''); };
  const run=async()=>{
    if(!img||busy) return; setBusy(true); setStatus(t.loading);
    try{
      if(!window.ort){
        await new Promise((res,rej)=>{ const s=document.createElement('script');
          s.src='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.min.js';
          s.onload=res; s.onerror=rej; document.head.appendChild(s); });
      }
      window.ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
      if(!window.__aksaraOcr){
        window.__aksaraOcr=await window.ort.InferenceSession.create('/aksara-jawa-converter/models/aksara-ocr.onnx',{executionProviders:['wasm']});
      }
      const session=window.__aksaraOcr;
      setStatus(t.reading);
      const image=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=img; });
      const scale=Math.min(1,2000/image.naturalWidth);
      const W=Math.round(image.naturalWidth*scale), H=Math.round(image.naturalHeight*scale);
      const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
      const cx=cv.getContext('2d',{willReadFrequently:true});
      cx.fillStyle='#fff'; cx.fillRect(0,0,W,H); cx.drawImage(image,0,0,W,H);
      const px=cx.getImageData(0,0,W,H).data;
      const dark=new Uint8Array(W*H);
      for(let i=0;i<W*H;i++){ const o=i*4; dark[i]=(0.299*px[o]+0.587*px[o+1]+0.114*px[o+2]<160)?1:0; }
      const rowSum=new Array(H).fill(0);
      for(let y=0;y<H;y++){ let n=0; for(let x=0;x<W;x++) n+=dark[y*W+x]; rowSum[y]=n; }
      let bands=[]; let inb=false; let start=0;
      for(let y=0;y<H;y++){ if(rowSum[y]>2&&!inb){start=y;inb=true;} if(rowSum[y]<=2&&inb){bands.push([start,y]);inb=false;} }
      if(inb) bands.push([start,H]);
      bands=bands.filter(b=>b[1]-b[0]>6);
      const merged=[];
      for(const b of bands){
        const prev=merged[merged.length-1];
        if(prev && b[0]-prev[1] < Math.max(12,(prev[1]-prev[0])*0.15)) prev[1]=b[1];
        else merged.push([b[0],b[1]]);
      }
      if(!merged.length) throw new Error('empty');
      const charset=['']; for(let c=0xA980;c<=0xA9DF;c++) charset.push(String.fromCodePoint(c));
      const lines=[];
      for(const [y0,y1] of merged){
        let x0=W,x1=0;
        for(let y=y0;y<y1;y++) for(let x=0;x<W;x++) if(dark[y*W+x]){ if(x<x0)x0=x; if(x>x1)x1=x; }
        if(x1<=x0) continue;
        const padX=Math.round((y1-y0)*0.22), padY=Math.round((y1-y0)*0.08);
        const sx=Math.max(0,x0-padX), sy=Math.max(0,y0-padY);
        const sw=Math.min(W,x1+padX)-sx, sh=Math.min(H,y1+padY)-sy;
        let lw=Math.round(sw*48/sh); lw=Math.min(1600,Math.max(32,Math.ceil(lw/4)*4));
        const lc=document.createElement('canvas'); lc.width=lw; lc.height=48;
        const lx=lc.getContext('2d',{willReadFrequently:true});
        lx.fillStyle='#fff'; lx.fillRect(0,0,lw,48);
        lx.drawImage(cv,sx,sy,sw,sh,0,0,lw,48);
        const lp=lx.getImageData(0,0,lw,48).data;
        const input=new Float32Array(3*48*lw);
        for(let i=0;i<48*lw;i++){ const o=i*4;
          input[i]=(lp[o]/255-0.5)/0.5;
          input[48*lw+i]=(lp[o+1]/255-0.5)/0.5;
          input[2*48*lw+i]=(lp[o+2]/255-0.5)/0.5;
        }
        const out=await session.run({image:new window.ort.Tensor('float32',input,[1,3,48,lw])});
        const logits=out.logits; const T=logits.dims[1], C=logits.dims[2];
        let text='', prev=-1;
        for(let tI=0;tI<T;tI++){
          let best=0,bv=-Infinity;
          for(let c=0;c<C;c++){ const v=logits.data[tI*C+c]; if(v>bv){bv=v;best=c;} }
          if(best!==0&&best!==prev) text+=charset[best]||'';
          prev=best;
        }
        if(text.trim()) lines.push(text.trim());
        setStatus(t.reading+' '+Math.round(lines.length/merged.length*100)+'%');
      }
      const clean=lines.join('\n').trim();
      if(!clean) throw new Error('empty');
      setText(clean); setStatus(t.done);
    }catch(e){ setStatus(t.fail); }
    setBusy(false);
  };
  return <Shell lang={lang} changeLang={changeLang} title={t.title} subtitle={t.sub} script="ꦥꦺꦴꦠꦺꦴ">
    <section className="card">
      <label htmlFor="foto">{t.pick}</label>
      <input id="foto" type="file" accept="image/*" capture="environment" onChange={onFile} className="textin" />
      {img && <img src={img} alt="" className="photoprev" />}
      <div className="row"><button type="button" disabled={!img||busy} onClick={run}>{busy?t.reading:t.run}</button></div>
      {status && <p role="status">{status}</p>}
      <p className="note">{t.note}</p>
      <label htmlFor="ext">{t.extracted}</label>
      <textarea id="ext" value={text} onChange={e=>setText(e.target.value)} className="jawa" style={{fontSize:'1.4rem'}} />
      <h2 style={{marginTop:18}}>{t.result}</h2>
      <div className="output latin" aria-live="polite">{latin||'…'}</div>
      <div className="row"><CopyBtn text={latin} lang={lang} /></div>
    </section>
    <Faq lang={lang} items={t.faq} />
  </Shell>;
}

/* ---------- 7 & 8. Sunda / Bali ---------- */
function ScriptTool({kind}){
  const [lang,changeLang]=useLang();
  const isSunda=kind==='sunda';
  const toScript=isSunda?latinToSunda:latinToBali, toLatin=isSunda?sundaToLatin:baliToLatin;
  const chart=isSunda?SUNDA_CHART:BALI_CHART, vowels=isSunda?SUNDA_VOWELS:BALI_VOWELS;
  const cls=isSunda?'sunda':'bali', font=isSunda?'Noto Sans Sundanese':'Noto Sans Balinese';
  const [dir,setDir]=useState('l2s');
  const [input,setInput]=useState(isSunda?'wilujeng sumping':'rahajeng rauh');
  const output=useMemo(()=>dir==='l2s'?toScript(input):toLatin(input),[input,dir]);
  const name=id=>isSunda?(id?'Aksara Sunda':'Sundanese Script'):(id?'Aksara Bali':'Balinese Script');
  const t=lang==='en'?{
    title:name(false)+' Translator Online',
    sub:`Convert Latin text to ${name(false)} and back, free and instant.`,
    l2s:'Latin → '+name(false), s2l:name(false)+' → Latin', swap:'⇄ Swap',
    labelL:isSunda?'Type Latin text here (é = taling, e = pepet, eu = paneuleung)':'Type Latin text here (use ê for pepet)',
    labelS:'Type or paste '+name(false)+' here', result:'Result', clear:'Clear', png:'Download PNG',
    chart:name(false)+' letters', vchart:'Independent vowels', ex:'Examples',
    faq:[[`What is ${name(false)}?`,isSunda?'Sundanese script is the traditional writing system of the Sundanese language of West Java. Each letter carries an inherent a vowel changed by vowel signs.':'Balinese script is the traditional writing system of Bali, used for Balinese and Sanskrit texts. Each letter carries an inherent a vowel changed by vowel signs.'],
    ['Can I copy or download the result?','Yes, copy the text or download it as a PNG image.']]}
  :{title:'Translate '+name(true)+' Online',
    sub:`Konverter tulisan Latin ke ${name(true).toLowerCase()} dan sebaliknya, gratis dan langsung.`,
    l2s:'Latin → '+name(true), s2l:name(true)+' → Latin', swap:'⇄ Tukar',
    labelL:isSunda?'Tulis teks Latin di sini (é = taling, e = pepet, eu = paneuleung)':'Tulis teks Latin di sini (gunakan ê untuk pepet)',
    labelS:'Tulis atau tempel '+name(true).toLowerCase()+' di sini', result:'Hasil', clear:'Bersihkan', png:'Unduh PNG',
    chart:'Tabel '+name(true).toLowerCase(), vchart:'Aksara swara', ex:'Contoh',
    faq:[['Apa itu '+name(true).toLowerCase()+'?',isSunda?'Aksara Sunda adalah sistem tulisan tradisional bahasa Sunda di Jawa Barat. Setiap aksara berbunyi konsonan + a, diubah dengan tanda vokal.':'Aksara Bali adalah sistem tulisan tradisional Bali, dipakai untuk bahasa Bali dan teks Sanskerta. Setiap aksara berbunyi konsonan + a, diubah dengan tanda vokal.'],
    ['Bisakah hasil disalin atau diunduh?','Bisa, salin teksnya atau unduh sebagai gambar PNG.']]};
  const examples=isSunda?['wilujeng sumping','hatur nuhun','bageur','bandung','sunda']:['rahajeng rauh','suksma','bali','denpasar','aksara'];
  const insert=g=>setInput(input+g);
  return <Shell lang={lang} changeLang={changeLang} title={t.title} subtitle={t.sub}
    script={toScript(isSunda?'aksara sunda':'aksara bali')}>
    <section className="card">
      <div className="tabs">
        <button type="button" className={dir==='l2s'?'active':''} onClick={()=>setDir('l2s')}>{t.l2s}</button>
        <button type="button" className={dir==='s2l'?'active':''} onClick={()=>setDir('s2l')}>{t.s2l}</button>
        <button type="button" onClick={()=>{setInput(output);setDir(dir==='l2s'?'s2l':'l2s');}}>{t.swap}</button>
      </div>
      <label htmlFor="in">{dir==='l2s'?t.labelL:t.labelS}</label>
      <textarea id="in" value={input} onChange={e=>setInput(e.target.value)}
        className={dir==='s2l'?cls:''} style={dir==='s2l'?{fontSize:'1.5rem'}:{}} />
      {dir==='s2l' && <div className={'kb '+cls}>
        {chart.map(([n,g])=><button key={n} type="button" onClick={()=>insert(g)}>{g}<small>{n}</small></button>)}
        {vowels.map(([n,g])=><button key={'v'+n} type="button" onClick={()=>insert(g)}>{g}<small>{n}</small></button>)}
        <button type="button" onClick={()=>insert(' ')}>{'\u00a0'}<small>{lang==='en'?'space':'spasi'}</small></button>
        <button type="button" onClick={()=>setInput(input.slice(0,-1))}>⌫<small>{lang==='en'?'delete':'hapus'}</small></button>
      </div>}
      <div className="row"><button type="button" onClick={()=>setInput('')}>{t.clear}</button></div>
      <h2 style={{marginTop:18}}>{t.result}</h2>
      <div className={'output '+(dir==='l2s'?cls:'latin')} aria-live="polite">{output||'…'}</div>
      <div className="row"><CopyBtn text={output} lang={lang} />
        <button type="button" onClick={()=>downloadPng(dir==='l2s'?output:input,font,(isSunda?'aksara-sunda':'aksara-bali')+'.png')}>{t.png}</button></div>
    </section>
    <section className="card"><h2>{t.ex}</h2>
      {examples.map(e=><div className="ex" key={e}><span>{e}</span><span className={cls} style={{fontSize:'1.4rem'}}>{toScript(e)}</span></div>)}
    </section>
    <section className="card"><h2>{t.chart}</h2><Chart items={chart} cls={cls} />
      <h2 style={{marginTop:18}}>{t.vchart}</h2><Chart items={vowels} cls={cls} /></section>
    <Faq lang={lang} items={t.faq} />
  </Shell>;
}
export function SundaTool(){ return <ScriptTool kind="sunda" />; }
export function BaliTool(){ return <ScriptTool kind="bali" />; }
