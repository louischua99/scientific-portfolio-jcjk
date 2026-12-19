const shapeBase={"name": "", "role": "", "lab": "", "topic": "", "heading": "", "intro": "", "simple": "", "description": "", "research": "", "labText": "", "labURL": "", "themes": [{"label": "", "question": "", "answer": "", "simpleQ": "", "simpleA": "", "term": "", "definition": ""}, {"label": "", "question": "", "answer": "", "simpleQ": "", "simpleA": "", "term": "", "definition": ""}, {"label": "", "question": "", "answer": "", "simpleQ": "", "simpleA": "", "term": "", "definition": ""}], "earlier": [{"title": "", "summary": "", "plain": ""}, {"title": "", "summary": "", "plain": ""}], "papers": [{"id": "", "title": "", "year": "", "journal": "", "authors": "", "credit": "", "doi": "", "summary": "", "plain": "", "tag": "", "contribution": ""}, {"id": "", "title": "", "year": "", "journal": "", "authors": "", "credit": "", "doi": "", "summary": "", "plain": "", "tag": "", "contribution": ""}, {"id": "", "title": "", "year": "", "journal": "", "authors": "", "credit": "", "doi": "", "summary": "", "plain": "", "tag": "", "contribution": ""}], "about": "", "bio": "", "bioPlain": "", "timeline": [{"title": "", "detail": "", "jump": ""}, {"title": "", "detail": "", "jump": ""}, {"title": "", "detail": "", "jump": ""}, {"title": "", "detail": "", "jump": ""}], "updates": "", "show": false, "posts": [{"url": "", "title": "", "body": "", "date": "", "native": false}, {"url": "", "title": "", "body": "", "date": "", "native": false}], "connect": "", "contact": "", "email": "", "profile": "", "cv": "", "faq": [{"question": "", "answer": "", "link": "", "url": ""}, {"question": "", "answer": "", "link": "", "url": ""}, {"question": "", "answer": "", "link": "", "url": ""}, {"question": "", "answer": "", "link": "", "url": ""}, {"question": "", "answer": "", "link": "", "url": ""}]}
const li='https://www.linkedin.com'
function parseLink(input){
 let raw=String(input||'').trim()
 if(!raw)return null
 const html=raw.startsWith('<')
 if(html){
  // Read only a LinkedIn source URL. Never insert pasted markup.
  const m=raw.match(/^<iframe\s[^>]*?\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i)||raw.match(/^<iframe\s+src\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i)
  if(!m)return null
  raw=(m[1]||m[2]||m[3]).replace(/&amp;/g,'&')
 }else{
  if(/^(?:[\w-]+\.)?linkedin\.com\/|^lnkd\.in\//i.test(raw))raw='https://'+raw
  const found=raw.match(/https?:\/\/[^\s<>"']+/i)
  if(!found)return null
  raw=found[0].replace(/[.,;)\]]+$/,'')
 }
 try{
  const u=new URL(raw)
  if(!/^https?:$/.test(u.protocol)||u.port||u.username||u.password)return null
  if(!html&&u.hostname==='lnkd.in'&&/^\/[\w-]+\/?$/.test(u.pathname))return {url:'https://lnkd.in'+u.pathname}
  if(!/^(?:(?:www|m|[a-z]{2})\.)?linkedin\.com$/i.test(u.hostname))return null
  const path=decodeURIComponent(u.pathname).replace(/\/+$/,'')
  const user=path.match(/^\/in\/([\p{L}\p{N}_.-]+)(?:\/recent-activity(?:\/(?:all|posts))?)?$/iu)
  if(user&&!html)return {profile:li+'/in/'+encodeURIComponent(user[1])+'/'}
  const feed=path.match(/^\/(?:embed\/)?feed\/update\/urn:li:(activity|share|ugcPost):(\d+)$/)
  if(html&&!feed)return null
  if(feed){
   const suffix='/feed/update/urn:li:'+feed[1]+':'+feed[2]
   return {url:li+suffix+'/',embed:li+'/embed'+suffix}
  }
  if(/^\/posts\/[^/]+$/.test(path)){
   const id=path.match(/(?:^|[-_/])activity[-:](\d+)(?:[-_]|$)/i)
   return {url:li+u.pathname,embed:id?li+'/embed/feed/update/urn:li:activity:'+id[1]:''}
  }
  if(/^\/pulse\/[^/]+$/.test(path))return {url:li+u.pathname}
 }catch{}
 return null
}
function linked(s,type){return parseLink(s)?.[type==='profile'?'profile':'url']||''}
function embedURL(s){return parseLink(s)?.embed||''}
const colourNames={bg:'Background',ink:'Headings & text',green:'Accent',soft:'Section background',muted:'Paragraphs',solid:'Buttons',links:'Links',phage:'Phage colour',glint:'Phage highlights',paper:'Cards & menus',line:'Dividers'}
const swatch=s=>Object.fromEntries(Object.keys(colourNames).map((name,i)=>[name,'#'+s.split(' ')[i]]))
function palette(light,dark){return {light:swatch(light),dark:swatch(dark)}}
const themes={
 Original:palette('faf9f3 0d3032 006e66 eaf2ed 4d6261 084f4c 006e66 188e85 65e5c3 fffefa cddbd4','0c2125 f3f1e6 7ae0cc 122e32 b7cac7 135f58 7ae0cc 3cbaab 9ff7dc 173639 325154'),
 Yale:palette('fbfaf6 092845 003e78 eaf0f7 41596f 00356b 0a518e 2464a6 92caff ffffff c8d6e4','07182c f4f6fb 9bcbff 102641 b6c9e2 1e538b 99cfff 518cd1 a1dcff 162d48 314c67'),
 Botanical:palette('fbf8eb 223b28 39643e e9efdc 4d614f 305b38 356039 51804a c5eb88 fffef5 cad4be','14241c f6f3df b4da8f 213728 c4d1b4 3b653e c1eb96 8bbe69 e8ffb5 294331 455f4a'),
 Clinical:palette('f6fbff 112a49 134ec8 e8f3ff 3c5571 154dce 104dc6 306dde 8ae1ff ffffff c7daed','06182d f1f9ff 83cbff 102744 b9d7f3 1b50ae 9ad4ff 4595f4 a1efff 102e51 354d6c'),
 Editorial:palette('faf4ea 28211d 843f2d f2e8da 62534c 322b28 823f32 995344 f3b880 fffaf3 dbccbd','231d1b fbf1e4 f0ae89 312924 d7c2b2 864633 fabe9a c07658 ffcca1 40322d 594742'),
 Midnight:palette('f3fafa 09253e 026764 e2f2f2 335567 0c334b 006763 018f99 75ffdb f8fffe bcd6db','071428 effdfa 4de6d1 0e2138 b5d2df 046966 52ead6 18cbb5 a9ffe7 112b46 244666')
}
const fonts={Georgia:"Georgia,'Times New Roman',serif",'DM Sans':'DM,Arial,sans-serif',Arial:'Arial,sans-serif',Palatino:"Palatino,'Palatino Linotype',Georgia,serif",System:'system-ui,sans-serif'}
const defaultLook={...themes.Original,heading:'Georgia',body:'DM Sans',headSize:100,bodySize:100,first:'light'}
const noPhoto={src:'',alt:'',shape:'circle',x:50,y:38,zoom:100}
let editMode='light',photoBusy=false
function validateExtras(obj){
 const a=obj.look,p=obj.photo
 const range=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi
 for(const m of ['light','dark'])for(const v of Object.values(a[m]))if(!/^#[\da-f]{6}$/i.test(v))throw Error()
 if(!Object.hasOwn(fonts,a.heading)||!Object.hasOwn(fonts,a.body)||!['light','dark'].includes(a.first)||!range(a.headSize,80,115)||!range(a.bodySize,90,125))throw Error()
 if(!['circle','rect'].includes(p.shape)||!range(p.x,0,100)||!range(p.y,0,100)||!range(p.zoom,100,200))throw Error()
 if(p.src&&(p.src.length>520000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(p.src)))throw Error()
}
const stringify=JSON.stringify,clone=a=>JSON.parse(stringify(a)),safeJSON=a=>stringify(a).replace(/</g,'\\u003c')
const https=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
const jumpURL=s=>['#contact','#research','#publications','#about','#top'].includes(s)?s:https(s)
const doi=s=>s.trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i,'')
const goodDOI=s=>/^10\.\d{4,9}\/[^\s<>"?#]+$/i.test(doi(s))
const emailOK=s=>/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(s)
function problem(a){
 if(!a.name.trim()||!a.heading.trim())return [0,'Enter a name and headline.']
 if(a.labURL&&!https(a.labURL))return [1,'Use an HTTPS link for the lab.']
 const seen=new Set()
 for(const [i,p] of a.papers.entries()){
  if(!p.title.trim()||!p.authors.trim()||!p.journal.trim()||!/^\d{4}$/.test(p.year)||!goodDOI(p.doi))return [3,'Check the title, authors, journal, four-digit year and DOI for paper '+(i+1)+'.',i]
  const code=doi(p.doi).toLowerCase()
  if(seen.has(code))return [3,'This DOI is already in the portfolio.',i]
  seen.add(code)
 }
 if(a.cv&&!https(a.cv))return [4,'Use an HTTPS link for the CV.']
 for(const [i,v] of a.timeline.entries())if(!v.title.trim())return [4,'Add a title to milestone '+(i+1)+'.',i]
 if(a.show)for(const [i,v] of a.posts.entries()){
  const u=parseLink(v.url),id=u?.embed||u?.url
  if(!u?.url||seen.has(id))return [5,'Check post '+(i+1)+'. Use a unique LinkedIn post link or embed code.',i]
  seen.add(id)
 }
 if(a.email&&!emailOK(a.email))return [6,'Check the professional email address.']
 if(a.profile&&!linked(a.profile,'profile'))return [6,'Enter a personal LinkedIn profile URL.']
 if(!a.profile&&!a.email)return [6,'Add an email or LinkedIn profile so people can reach you.']
 for(const [i,v] of a.faq.entries())if(!v.question.trim()||(!v.answer.trim()&&!v.link.trim())||(v.link||v.url)&&(!v.link.trim()||!jumpURL(v.url)))return [7,'Check question '+(i+1)+' and its answer. Links need a label and a valid destination.',i]
}
function checked(a){
 const start={...shapeBase,look:defaultLook,photo:noPhoto}
 function shape(sample,v,k){
  if(Array.isArray(sample)){
   if(!Array.isArray(v)||!v.length&&k!=='posts'||['themes','earlier'].includes(k)&&sample.length!==v.length||k==='posts'&&v.length>3)throw Error()
   return v.map(row=>shape(sample[0],row,k))
  }
  if(typeof sample==='object')return Object.fromEntries(Object.keys(sample).map(j=>[j,shape(sample[j],v[j],j)]))
  if(typeof sample!==typeof v)throw Error()
  return v
 }
 if(!a.look){a={...a,look:defaultLook,posts:a.posts.map(p=>({...p,native:true}))}}
 const obj=shape(start,{photo:noPhoto,...a},'')
 validateExtras(obj)
 const ids=obj.papers.map(p=>p.id)
 if(ids.some(id=>! /^(?:abp013|candida-auris|shigella|paper-\d+)$/.test(id))||new Set(ids).size!==ids.length||obj.timeline.some(t=>!['','#publications','#research',''].includes(t.jump)))throw Error()
 return obj
}

function publishable(raw){
 const a=checked(raw)
 const issue=problem(a)
 if(issue)throw Error(issue[1])
 a.posts=a.show?a.posts.map(p=>({...p,url:linked(p.url,'post')})):[]
 a.profile=linked(a.profile,'profile')
 a.show=Boolean(a.show&&(a.profile||a.posts.length))
 return a
}
export {checked,problem,publishable,fonts,doi,https,linked,jumpURL,emailOK,goodDOI,safeJSON}
