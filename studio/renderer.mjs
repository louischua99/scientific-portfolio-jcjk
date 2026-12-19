import {fonts,doi,https,linked,jumpURL,emailOK,goodDOI,safeJSON} from "./rules.mjs"
function rendering(document,blank){
 const all=(d,s)=>[...d.querySelectorAll(s)]
function luminance(hex){
 return [1,3,5].reduce((sum,j,i)=>{
  let n=parseInt(hex.slice(j,j+2),16)/255
  return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
 },0)
}
function lookStyle(a){
 const vars=p=>Object.entries(p).map(([key,v])=>'--'+key+':'+v+';').join('')+'--onSolid:'+(luminance(p.solid)>.179?'#061316':'#ffffff')+';'
 return 'html:root{'+vars(a.light)+'--headScale:'+a.headSize/100+';--bodyScale:'+a.bodySize/100+';--headingFont:'+fonts[a.heading]+';--bodyFont:'+fonts[a.body]+'}html:root.dark{'+vars(a.dark)+'}'
}
function putLook(doc,x){
 const dark=x.look.first==='dark'
 doc.querySelector('#look').textContent=lookStyle(x.look)
 doc.documentElement.classList.toggle('dark',dark)
 const night=doc.querySelector('#night')
 night.textContent=dark?'☀':'☾';night.setAttribute('aria-pressed',String(dark))
 if(!x.photo.src)return
 const q=s=>doc.querySelector(s)
 const words=make('div');words.className='connectWords'
 const wrap=q('#contact .wrap');q('#contact').classList.add('withPhoto')
 for(const el of [...wrap.children].slice(0,4))words.append(el)
 wrap.prepend(words)
 q('#signals').hidden=true
 const portrait=make('div');portrait.className='portrait '+x.photo.shape
 const crop=make('div');crop.className='crop'
 const pic=make('img');pic.alt=x.photo.alt.trim()||'Portrait of '+x.name;pic.decoding='async'
 crop.append(pic);portrait.append(crop,make('i'),make('b'));words.after(portrait)
 pose(portrait,x.photo)
}
function pose(el,p){
 if(!el)return
 el.style.setProperty('--x',p.x+'%');el.style.setProperty('--y',p.y+'%');el.style.setProperty('--zoom',p.zoom/100)
}
const make=(tag,t)=>{let n=document.createElement(tag);n.textContent=t??'';return n}
function formatted(node,s){
 node.replaceChildren()
 s.split('*').forEach((chunk,i,arr)=>{
  const el=i%2&&i<arr.length-1?make('em'):node
  if(el!==node)node.append(el)
  else if(i%2)node.append('*')
  chunk.split('\n').forEach((line,j)=>{if(j)el.append(make('br'));el.append(line)})
 })
}
function render(x){
 const doc=blank.cloneNode(true),q=s=>doc.querySelector(s),put=(s,v,d=doc)=>{const node=d.querySelector(s);if(node.textContent!==v)node.textContent=v;return node}
 const name=x.name.trim(),pageTitle=name+' · '+x.topic
 doc.title=pageTitle
 q('meta[name=author]').content=name;q('meta[property="og:title"]').content=pageTitle
 q('meta[name=description]').content=q('meta[property="og:description"]').content=x.description
 q('.logo').lastChild.textContent=name
 put('.hero .label',x.topic);formatted(q('h1'),x.heading)
 put('.role b',[name,x.role].filter(Boolean).join(' · '));put('.role span',x.lab);put('.byline',x.lab)
 put('.hero .technical',x.intro);put('.hero .plain',x.simple)
 formatted(q('#research h2'),x.research)
 const lab=q('#research>a')
 if(https(x.labURL)){lab.href=https(x.labURL);lab.textContent=x.labText||'Lab website ↗'}else lab.remove()
 all(doc,'.pass').forEach((n,i)=>{
  const a=x.themes[i]
  put('.meta','0'+(i+1)+' / '+a.label,n);n.querySelector('.mini').setAttribute('aria-label','Enlarge illustration for '+a.label)
  for(const [s,k] of [['.technical h3','question'],['.technical p','answer'],['.plain h3','simpleQ'],['.plain p','simpleA'],['summary','term'],['details p','definition']])put(s,a[k],n)
  if(!a.term||!a.definition)n.querySelector('details').remove()
 })
 all(doc,'.earlier>div:not(.label)').forEach((n,i)=>{const a=x.earlier[i];put('h3',a.title,n);put('.technical',a.summary,n);put('.plain',a.plain,n)})
 for(const link of all(doc,'.earlier a'))if(!x.papers.some(p=>'#'+p.id===link.hash))link.remove()
 const schema={'@context':'https://schema.org','@type':'ProfilePage',mainEntity:{'@type':'Person',name,description:x.description,jobTitle:x.role,affiliation:{'@type':'Organization',name:x.lab},knowsAbout:[x.topic,...x.themes.map(a=>a.label)]},mentions:[]}
 const papers=q('#papers');papers.replaceChildren()
 for(const a of x.papers){
  const n=(blank.getElementById(a.id)||blank.querySelector('.pub')).cloneNode(true),url='https://doi.org/'+doi(a.doi)
  n.id=a.id
  n.querySelector('.meta').replaceChildren(a.year,make('br'),a.journal)
  put('.badge',a.credit,n).classList.toggle('lead',/first author/i.test(a.credit));n.querySelector('.badge').hidden=!a.credit
  put('h3',a.title,n);put('.authors',a.authors,n);put('.technical',a.summary,n);put('.plain',a.plain||a.summary,n)
  put('.panel .meta',a.tag,n);put('.panel a','DOI '+doi(a.doi)+' ↗',n)
  n.querySelector('.panel').id='detail-'+a.id;n.querySelector('.more').setAttribute('aria-controls','detail-'+a.id)
  if(a.contribution)n.querySelector('.panel').append(make('p',a.contribution))
  for(const link of all(n,'a'))link.href=goodDOI(a.doi)?url:'#publications'
  papers.append(n);schema.mentions.push({'@type':'ScholarlyArticle',name:a.title,datePublished:a.year,url})
 }
 q('script[type="application/ld+json"]').textContent=safeJSON(schema)
 formatted(q('#about h2'),x.about)
 for(const [selector,body] of [['#about .technical',x.bio],['#about .plain',x.bioPlain]]){
  const n=q(selector);n.replaceChildren(...body.split(/\n\s*\n/).map(s=>{let p=make('p',s);p.className='bio';return p}))
 }
 const timeline=q('.timeline ol');timeline.replaceChildren()
 for(const a of x.timeline){
  const item=make('li');item.append(make('h4',a.title))
  if(a.detail)item.append(make('p',a.detail))
  if(a.jump){const link=make('a',a.jump==='#research'?'Current research ↑':'Selected publications ↑');link.className='textlink';link.href=a.jump;item.append(link)}
  timeline.append(item)
 }
 if(https(x.cv)){const a=make('a','View CV ↗');a.className='textlink';a.href=https(x.cv);a.target='_blank';a.rel='noopener noreferrer';q('#about .two>div').append(a)}
 formatted(q('#updates h2'),x.updates);formatted(q('footer h2'),x.connect);put('.contactcopy',x.contact)
 put('footer .bottom span','© '+pageTitle)
 all(doc,'#faq details').forEach(n=>n.remove())
 for(const a of x.faq){
  const n=make('details'),p=make('p',a.answer)
  if(a.link&&jumpURL(a.url)){const l=make('a',a.link);l.className='textlink';l.href=jumpURL(a.url);if(https(a.url)){l.target='_blank';l.rel='noopener noreferrer'}p.append(' ',l)}
  n.append(make('summary',a.question),p);q('#faq').append(n)
 }
 const profile=linked(x.profile,'profile'),posts=x.show?x.posts.map(a=>({...a,url:linked(a.url,'post')})).filter(a=>a.url):[]
 const data={profile,posts,show:!!(x.show&&(profile||posts.length)),email:emailOK(x.email)?x.email:''}
 q('#portfolioData').textContent=safeJSON(data)
 putLook(doc,x)
 q('#v5').textContent=safeJSON({...x,...data})
 return '<!doctype html>\n'+doc.documentElement.outerHTML
}

return {render,make,luminance,pose,lookStyle}
}
export {rendering}
