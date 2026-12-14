// Aksara Jawa (Hanacaraka) transliteration engine.
// Latin -> Javanese and Javanese -> Latin. Pure functions, no dependencies.
//
// Conventions (school standard):
//   e  = taling (ꦺ)      ê / ə = pepet (ꦼ)
//   ng ny th dh are single consonants (nga, nya, tta, dda)
//   final -ng = cecak, final -r = layar, final -h = wignyan,
//   other final consonants take pangkon.
//   medial -r- = cakra, medial -y- = pengkal, consonant + "re"(pepet) = keret.
//   Capital Latin letter -> aksara murda when options.murda is true (default).

const C = {
  ha:'\uA9B2', na:'\uA9A4', ca:'\uA995', ra:'\uA9AB', ka:'\uA98F',
  da:'\uA9A2', ta:'\uA9A0', sa:'\uA9B1', wa:'\uA9AE', la:'\uA9AD',
  pa:'\uA9A5', dha:'\uA99D', ja:'\uA997', ya:'\uA9AA', nya:'\uA99A',
  ma:'\uA9A9', ga:'\uA992', ba:'\uA9A7', tha:'\uA99B', nga:'\uA994',
};
const BASE = { h:C.ha,n:C.na,c:C.ca,r:C.ra,k:C.ka,d:C.da,t:C.ta,s:C.sa,w:C.wa,
  l:C.la,p:C.pa,j:C.ja,y:C.ya,m:C.ma,g:C.ga,b:C.ba,
  ng:C.nga, ny:C.nya, th:C.tha, dh:C.dha,
  // foreign sounds with cecak telu
  f:C.pa+'\uA9B3', v:C.pa+'\uA9B3', z:C.ja+'\uA9B3', kh:C.ka+'\uA9B3',
  q:C.ka+'\uA9B3', x:C.ka+'\uA9B3', sy:'\uA9AF' };
const MURDA = { k:'\uA991', g:'\uA993', c:'\uA996', ny:'\uA998', t:'\uA9A1',
  p:'\uA9A6', b:'\uA9A8', s:'\uA9AF', n:'\uA99F' };
const SWARA = { a:'\uA984', i:'\uA986', u:'\uA988', e:'\uA98C', o:'\uA98E',
  'ê':C.ha+'\uA9BC', 'ə':C.ha+'\uA9BC' };
const VSIGN = { a:'', i:'\uA9B6', u:'\uA9B8', e:'\uA9BA',
  o:'\uA9BA\uA9B4', 'ê':'\uA9BC', 'ə':'\uA9BC' };
const CECAK='\uA981', LAYAR='\uA982', WIGNYAN='\uA983',
  KERET='\uA9BD', PENGKAL='\uA9BE', CAKRA='\uA9BF', PANGKON='\uA9C0';
const DIGITS='꧐꧑꧒꧓꧔꧕꧖꧗꧘꧙';
const VOWELS=new Set(['a','i','u','e','o','ê','ə']);
const DIGRAPHS=['ng','ny','th','dh','kh','sy'];

function tokenize(word){
  const toks=[]; let i=0;
  while(i<word.length){
    const ch=word[i], two=word.slice(i,i+2).toLowerCase();
    if(/[0-9]/.test(ch)){ toks.push({t:'digit',v:ch}); i++; continue; }
    if(VOWELS.has(ch.toLowerCase()) && ch.toLowerCase()===ch || VOWELS.has(ch)){
      toks.push({t:'vowel',v:ch.toLowerCase(),cap:ch!==ch.toLowerCase()}); i++; continue; }
    if(DIGRAPHS.includes(two)){ toks.push({t:'cons',v:two,cap:ch!==ch.toLowerCase()}); i+=2; continue; }
    if(BASE[ch.toLowerCase()]){ toks.push({t:'cons',v:ch.toLowerCase(),cap:ch!==ch.toLowerCase()}); i++; continue; }
    toks.push({t:'raw',v:ch}); i++;
  }
  return toks;
}

export function latinToJavanese(text, options={}){
  const murda = options.murda !== false;
  return text.split(/(\s+)/).map(part=>{
    if(/^\s+$/.test(part)||part==='') return part;
    return convertWord(part, murda);
  }).join('');
}

function convertWord(word, murda){
  // strip trailing punctuation, convert, reattach as pada
  let trail='';
  while(word.length && /[,.!?;:]/.test(word[word.length-1])){
    const p=word[word.length-1]; word=word.slice(0,-1);
    trail = (p===','?'\uA9C8':p==='.'?'\uA9C9':p)+trail;
  }
  const toks=tokenize(word); let out=''; let i=0;
  const baseOf=t=> (murda&&t.cap&&MURDA[t.v])?MURDA[t.v]:BASE[t.v];
  while(i<toks.length){
    const t=toks[i];
    if(t.t==='digit'){ out+=DIGITS[+t.v]; i++; continue; }
    if(t.t==='raw'){ out+=t.v; i++; continue; }
    if(t.t==='vowel'){ out+=SWARA[t.v]; i++; continue; }
    // consonant
    const n1=toks[i+1], n2=toks[i+2];
    // consonant + r/y + vowel  -> cakra / pengkal
    if(n1&&n1.t==='cons'&&(n1.v==='r'||n1.v==='y')&&n2&&n2.t==='vowel'){
      if(n1.v==='r'&&(n2.v==='ê'||n2.v==='ə')){ out+=baseOf(t)+KERET; }
      else out+=baseOf(t)+(n1.v==='r'?CAKRA:PENGKAL)+VSIGN[n2.v];
      i+=3; continue;
    }
    if(n1&&n1.t==='vowel'){ out+=baseOf(t)+VSIGN[n1.v]; i+=2; continue; }
    // consonant with no vowel: final or before another consonant
    if(t.v==='ng') out+=CECAK;
    else if(t.v==='r') out+=LAYAR;
    else if(t.v==='h') out+=WIGNYAN;
    else out+=baseOf(t)+PANGKON;
    i++;
  }
  return out+trail;
}

// ---------- reverse ----------
const REV_BASE={};
for(const [k,v] of Object.entries(BASE)) if(v.length===1) REV_BASE[v]=k;
Object.assign(REV_BASE,{ '\uA991':'K','\uA993':'G','\uA996':'C','\uA998':'Ny',
  '\uA9A1':'T','\uA9A6':'P','\uA9A8':'B','\uA9AF':'S','\uA99F':'N',
  '\uA9AC':'r','\uA989':'re','\uA98A':'le' });
const REV_SWARA={ '\uA984':'a','\uA986':'i','\uA987':'i','\uA988':'u',
  '\uA98C':'e','\uA98D':'ai','\uA98E':'o','\uA985':'i' };

export function javaneseToLatin(text){
  let out=''; const chars=[...text]; let i=0;
  while(i<chars.length){
    const ch=chars[i];
    if(REV_SWARA[ch]){ out+=REV_SWARA[ch]; i++; continue; }
    if(ch===CECAK){ out+='ng'; i++; continue; }
    if(ch===LAYAR){ out+='r'; i++; continue; }
    if(ch===WIGNYAN){ out+='h'; i++; continue; }
    if(ch==='\uA9C8'){ out+=','; i++; continue; }
    if(ch==='\uA9C9'){ out+='.'; i++; continue; }
    const di=DIGITS.indexOf(ch);
    if(di>=0){ out+=di; i++; continue; }
    if(REV_BASE[ch]){
      let cons=REV_BASE[ch]; i++;
      if(chars[i]==='\uA9B3'){ // cecak telu foreign
        cons = cons==='p'?'f':cons==='j'?'z':cons==='k'?'kh':cons; i++;
      }
      let vowel='a', dead=false;
      // medial signs may combine with vowel signs
      let medial='';
      while(i<chars.length){
        const s=chars[i];
        if(s===CAKRA){ medial+='r'; i++; }
        else if(s===PENGKAL){ medial+='y'; i++; }
        else if(s===KERET){ medial+='r'; vowel='ê'; i++; }
        else if(s==='\uA9B6'||s==='\uA9B7'){ vowel='i'; i++; }
        else if(s==='\uA9B8'||s==='\uA9B9'){ vowel='u'; i++; }
        else if(s==='\uA9BC'){ vowel='ê'; i++; }
        else if(s==='\uA9BA'){ vowel = chars[i+1]==='\uA9B4' ? 'o':'e'; i+= vowel==='o'?2:1; }
        else if(s==='\uA9B4'){ i++; } // tarung long a
        else if(s===PANGKON){ dead=true; i++; break; }
        else break;
      }
      out+=cons+medial+(dead?'':vowel);
      continue;
    }
    out+=ch; i++;
  }
  return out;
}
export const HANACARAKA=[['ha',C.ha],['na',C.na],['ca',C.ca],['ra',C.ra],['ka',C.ka],
 ['da',C.da],['ta',C.ta],['sa',C.sa],['wa',C.wa],['la',C.la],['pa',C.pa],['dha',C.dha],
 ['ja',C.ja],['ya',C.ya],['nya',C.nya],['ma',C.ma],['ga',C.ga],['ba',C.ba],['tha',C.tha],['nga',C.nga]];
