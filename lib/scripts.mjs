// Sundanese and Balinese transliteration engines. Pure functions.
// Sundanese convention: e = pepet, é = taling, eu = paneuleung.
// Balinese convention: e = taling, ê/ə = pepet (same as Javanese page).

function makeEngine(cfg){
  const vowels = new Set(Object.keys(cfg.swara));
  const digraphs = cfg.digraphs;
  function tokenize(word){
    const toks=[]; let i=0;
    while(i<word.length){
      const ch=word[i], low=ch.toLowerCase(), two=word.slice(i,i+2).toLowerCase();
      if(/[0-9]/.test(ch)){ toks.push({t:'digit',v:ch}); i++; continue; }
      if(cfg.vowelDigraphs && cfg.vowelDigraphs.includes(two)){ toks.push({t:'vowel',v:two}); i+=2; continue; }
      if(vowels.has(low)){ toks.push({t:'vowel',v:low}); i++; continue; }
      if(digraphs.includes(two)){ toks.push({t:'cons',v:two}); i+=2; continue; }
      if(cfg.base[low]){ toks.push({t:'cons',v:low}); i++; continue; }
      toks.push({t:'raw',v:ch}); i++;
    }
    return toks;
  }
  function convertWord(word){
    let trail='';
    while(word.length && /[,.!?;:]/.test(word[word.length-1])){
      const p=word[word.length-1]; word=word.slice(0,-1);
      trail=((p===','&&cfg.comma)||(p==='.'&&cfg.period)||p)+trail;
    }
    const toks=tokenize(word); let out=''; let i=0;
    while(i<toks.length){
      const t=toks[i];
      if(t.t==='digit'){ out+=cfg.digits[+t.v]; i++; continue; }
      if(t.t==='raw'){ out+=t.v; i++; continue; }
      if(t.t==='vowel'){ out+=cfg.swara[t.v]; i++; continue; }
      const n1=toks[i+1], n2=toks[i+2];
      // medial cluster: consonant + r/y/l + vowel
      if(n1&&n1.t==='cons'&&cfg.medial[n1.v]&&n2&&n2.t==='vowel'){
        out+=cfg.base[t.v]+cfg.medial[n1.v]+cfg.vsign[n2.v]; i+=3; continue;
      }
      if(n1&&n1.t==='vowel'){ out+=cfg.base[t.v]+cfg.vsign[n1.v]; i+=2; continue; }
      // dead consonant: final sign, or virama before next consonant (pasangan)
      const nextIsCons = n1&&n1.t==='cons';
      if(cfg.finals[t.v] && !nextIsCons){ out+=cfg.finals[t.v]; i++; continue; }
      if(nextIsCons && cfg.pasanganVirama){ out+=cfg.base[t.v]+cfg.pasanganVirama; i++; continue; }
      if(cfg.pasanganSpecial && nextIsCons && cfg.pasanganSpecial[n1.v] && false){ /* handled below */ }
      out+=cfg.base[t.v]+cfg.virama; i++;
    }
    return out+trail;
  }
  const toScript = text => text.split(/(\s+)/).map(p=>/^\s+$/.test(p)||p===''?p:convertWord(p)).join('');

  // reverse
  const revBase={}; for(const [k,v] of Object.entries(cfg.base)) if([...v].length===1) revBase[v]=k;
  const revSwara={}; for(const [k,v] of Object.entries(cfg.swara)) revSwara[v]=k;
  const revFinal={}; for(const [k,v] of Object.entries(cfg.finals)) revFinal[v]=k;
  const revMedial={}; for(const [k,v] of Object.entries(cfg.medial)) revMedial[v]=k;
  const revVsign={}; for(const [k,v] of Object.entries(cfg.vsign)) if(v) revVsign[v]=k;
  function toLatin(text){
    let out=''; const chars=[...text]; let i=0;
    while(i<chars.length){
      const ch=chars[i];
      if(revSwara[ch]){ out+=revSwara[ch]; i++; continue; }
      if(revFinal[ch]){ out+=revFinal[ch]; i++; continue; }
      if(ch===cfg.comma){ out+=','; i++; continue; }
      if(ch===cfg.period){ out+='.'; i++; continue; }
      const di=cfg.digits.indexOf(ch); if(di>=0){ out+=di; i++; continue; }
      if(revBase[ch]){
        let cons=revBase[ch]; i++; let vowel='a', dead=false, medial='';
        while(i<chars.length){
          const s=chars[i];
          if(revMedial[s]){ medial+=revMedial[s]; i++; }
          else if(revVsign[s]){ vowel=revVsign[s]; i++; }
          else if(s===cfg.virama||s===cfg.pasanganVirama){ dead=true; i++; break; }
          else break;
        }
        out+=cons+medial+(dead?'':vowel); continue;
      }
      out+=ch; i++;
    }
    return out;
  }
  return { toScript, toLatin };
}

// ---- Sundanese (Aksara Sunda) ----
const sundaCfg={
  base:{k:'\u1B8A',q:'\u1B8B',g:'\u1B8C',ng:'\u1B8D',c:'\u1B8E',j:'\u1B8F',z:'\u1B90',ny:'\u1B91',
    t:'\u1B92',d:'\u1B93',n:'\u1B94',p:'\u1B95',f:'\u1B96',v:'\u1B97',b:'\u1B98',m:'\u1B99',
    y:'\u1B9A',r:'\u1B9B',l:'\u1B9C',w:'\u1B9D',s:'\u1B9E',x:'\u1B9F',h:'\u1BA0',kh:'\u1BAE',sy:'\u1BAF'},
  digraphs:['ng','ny','kh','sy'], vowelDigraphs:['eu'],
  swara:{a:'\u1B83',i:'\u1B84',u:'\u1B85','é':'\u1B86',o:'\u1B87',e:'\u1B88',eu:'\u1B89'},
  vsign:{a:'',i:'\u1BA4',u:'\u1BA5','é':'\u1BA6',o:'\u1BA7',e:'\u1BA8',eu:'\u1BA9'},
  finals:{ng:'\u1B80',r:'\u1B81',h:'\u1B82'},
  medial:{y:'\u1BA1',r:'\u1BA2',l:'\u1BA3'},
  virama:'\u1BAA', pasanganVirama:'\u1BAB',
  digits:'\u1BB0\u1BB1\u1BB2\u1BB3\u1BB4\u1BB5\u1BB6\u1BB7\u1BB8\u1BB9',
  comma:',', period:'.',
};
const sunda=makeEngine(sundaCfg);
export const latinToSunda=sunda.toScript, sundaToLatin=sunda.toLatin;
export const SUNDA_CHART=[['ka','\u1B8A'],['ga','\u1B8C'],['nga','\u1B8D'],['ca','\u1B8E'],['ja','\u1B8F'],
 ['nya','\u1B91'],['ta','\u1B92'],['da','\u1B93'],['na','\u1B94'],['pa','\u1B95'],['ba','\u1B98'],
 ['ma','\u1B99'],['ya','\u1B9A'],['ra','\u1B9B'],['la','\u1B9C'],['wa','\u1B9D'],['sa','\u1B9E'],['ha','\u1BA0']];
export const SUNDA_VOWELS=[['a','\u1B83'],['i','\u1B84'],['u','\u1B85'],['é','\u1B86'],['o','\u1B87'],['e','\u1B88'],['eu','\u1B89']];

// ---- Balinese (Aksara Bali) ----
const baliCfg={
  base:{h:'\u1B33',n:'\u1B26',c:'\u1B18',r:'\u1B2D',k:'\u1B13',d:'\u1B24',t:'\u1B22',s:'\u1B32',
    w:'\u1B2F',l:'\u1B2E',m:'\u1B2B',g:'\u1B15',b:'\u1B29',ng:'\u1B17',p:'\u1B27',j:'\u1B1A',
    y:'\u1B2C',ny:'\u1B1C',f:'\u1B48',v:'\u1B49',z:'\u1B4A',kh:'\u1B46',q:'\u1B45'},
  digraphs:['ng','ny','kh'],
  swara:{a:'\u1B05',i:'\u1B07',u:'\u1B09',e:'\u1B0F',o:'\u1B11','ê':'\u1B33\u1B42','ə':'\u1B33\u1B42'},
  vsign:{a:'',i:'\u1B36',u:'\u1B38',e:'\u1B3E',o:'\u1B40','ê':'\u1B42','ə':'\u1B42'},
  finals:{ng:'\u1B02',r:'\u1B03',h:'\u1B04'},
  medial:{},
  virama:'\u1B44', pasanganVirama:'\u1B44',
  digits:'\u1B50\u1B51\u1B52\u1B53\u1B54\u1B55\u1B56\u1B57\u1B58\u1B59',
  comma:'\u1B5E', period:'\u1B5F',
};
const bali=makeEngine(baliCfg);
export const latinToBali=bali.toScript, baliToLatin=bali.toLatin;
export const BALI_CHART=[['ha','\u1B33'],['na','\u1B26'],['ca','\u1B18'],['ra','\u1B2D'],['ka','\u1B13'],
 ['da','\u1B24'],['ta','\u1B22'],['sa','\u1B32'],['wa','\u1B2F'],['la','\u1B2E'],['ma','\u1B2B'],
 ['ga','\u1B15'],['ba','\u1B29'],['nga','\u1B17'],['pa','\u1B27'],['ja','\u1B1A'],['ya','\u1B2C'],['nya','\u1B1C']];
export const BALI_VOWELS=[['a','\u1B05'],['i','\u1B07'],['u','\u1B09'],['e','\u1B0F'],['o','\u1B11']];
