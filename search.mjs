export const tokens = value => String(value??'').normalize('NFKC').toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[];
export const normalize=value=>tokens(value).join(' ');
export const isPhrase=value=>(String(value).match(/[a-z]+(?:[-'][a-z]+)*/gi)||[]).length>=2;
const families=[["be","is","are","was","were","been","being"],["build","built","building"],["fall","fell","fallen","falling"],["come","came","coming","comes"],["hold","held","holding"],["make","made","making"],["spring","sprang","sprung","springing"],["account","accounted","accounting","accounts"],["interval","intervals"],["factor","factored","factoring","factors"],["open","opened","opening","opens"],["compare","compared","comparing"],["look","looked","looking","looks"],["fit","fitted","fitting","fits"]];
const stems=new Map(families.flatMap(f=>f.map(w=>[w,f[0]]))),stem=w=>stems.get(w)||w;
export function distance(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]!==b[j-1]));row=next;}return row[b.length];}
function tokenMatch(q,t){if(q===t)return 1;if(stem(q)===stem(t))return 2;if(t.startsWith(q))return 3;if(q.length>=3&&t.includes(q))return 4;if(q.length>=4&&Math.abs(q.length-t.length)<=(q.length>=7?2:1)&&distance(q,t)<=(q.length>=7?2:1))return 5;return 99;}
const labels=['完整词组精确匹配','完整单词匹配','词形变化匹配','单词前缀匹配','单词部分匹配','拼写接近匹配'];
export function evaluate(entry,query){const q=String(query).normalize('NFKC').trim().toLowerCase();if(!q)return null;
const cn=q.match(/[\u3400-\u9fff]+/g)||[],qt=tokens(q),meanings=entry.meaning.split(/[；;]/),keywords=entry.keywords||[];
let chineseScore=null;if(cn.length){if(!cn.every(t=>entry.meaning.includes(t)||keywords.some(k=>k.includes(t))))return null;chineseScore=meanings.includes(q)?1150:keywords.includes(q)?1100:cn.some(t=>t.length===1)?700:950;}
if(!qt.length)return chineseScore?{score:chineseScore,reason:'中文释义与近义关键词匹配',matchedTokens:[]}:null;
let best=null;for(const form of [entry.english,...entry.aliases||[]]){const ft=tokens(form);let level=0,matched=[];
if(normalize(form)!==qt.join(' ')){const used=new Set();let failed=false;for(const word of qt){const cs=ft.map((t,i)=>({t,i,l:tokenMatch(word,t)})).filter(x=>!used.has(x.i)).sort((a,b)=>a.l-b.l);const c=cs[0];if(!c||c.l===99){failed=true;break;}used.add(c.i);level=Math.max(level,c.l);matched.push(c.t);}if(failed)continue;}else matched=ft;
let score=level===0?1300:level===1?1000:level===2?850:level===3?900:level===4?750:600;
if(level>0&&normalize(form).startsWith(qt.join(' ')))score=1050;
score-=Math.max(0,ft.length-qt.length);if(chineseScore!==null)score=(score+chineseScore)/2;
if(!best||score>best.score)best={score,reason:cn.length?'中英文关键词共同匹配':labels[level],matchedTokens:tokens(entry.english).filter(t=>qt.some(q=>tokenMatch(q,t)<99))};}return best;}
export function createIndex(entries){const valid=entries.filter(e=>isPhrase(e.english)&&e.occurrences?.length&&e.occurrences.every(o=>o.page>=1&&o.page<=16));const tokenIndex=new Map();valid.forEach((e,i)=>new Set([e.english,...e.aliases||[]].flatMap(tokens)).forEach(t=>{if(!tokenIndex.has(t))tokenIndex.set(t,new Set());tokenIndex.get(t).add(i);}));return {entries:valid,tokenIndex};}
export function search(source,query){const index=Array.isArray(source)?createIndex(source):source,q=tokens(query);let candidates=index.entries;if(!/[\u3400-\u9fff]/.test(query)&&q.length){let ids=null;for(const word of q){const found=new Set();for(const [t,list] of index.tokenIndex)if(tokenMatch(word,t)<99)for(const id of list)found.add(id);ids=ids===null?found:new Set([...ids].filter(i=>found.has(i)));}candidates=[...ids||[]].map(i=>index.entries[i]);}return candidates.map(e=>{const m=evaluate(e,query);return m?{...e,...m}:null;}).filter(Boolean).sort((a,b)=>b.score-a.score||a.english.localeCompare(b.english,'en'));}
