function div(parent,cls){
 const el=make('div');el.className=cls;parent.append(el);return el
}
function heading(parent,label){const e=make('h3',label);parent.append(e);return e}
function slider(parent,obj,key,label,lo,hi,onChange){
 const l=make('label',label),n=make('input'),out=make('output')
 l.className='slider';n.type='range';n.min=lo;n.max=hi;n.value=obj[key];n.dataset.key=key
 out.textContent=n.value+'%';l.append(out,n);parent.append(l)
 n.oninput=()=>{change(()=>obj[key]=Number(n.value),n);out.textContent=n.value+'%';onChange()}
 n.onchange=()=>active=''
}
function pick(parent,obj,key,label,choices,onChange){
 const l=make('label',label),n=make('select');l.className='field';n.dataset.key=key
 for(const [value,title] of Object.entries(choices))n.add(new Option(title,value))
 n.value=obj[key];l.append(n);parent.append(l)
 n.onchange=()=>{change(()=>obj[key]=n.value);onChange()}
}
function repaint(){
 const d=frame.contentDocument,w=frame.contentWindow
 if(!d?.querySelector('#look')||!w?.updateColours)return
 d.querySelector('#look').textContent=lookStyle(x.look)
 if(d.documentElement.classList.contains('dark')!==(editMode==='dark'))d.querySelector('#night').click()
 else w.updateColours()
}
function design(){
 const a=x.look
 const title=div(fields,'minirow')
 heading(title,'Colour presets')
 action(title,'Reset design',()=>{change(()=>x.look=clone(defaultLook));editMode='light';draw();repaint()},'light reset')
 const grid=div(fields,'presets')
 function updateSelected(){
  for(const btn of grid.children)btn.setAttribute('aria-pressed',String(['light','dark'].every(m=>stringify(themes[btn.dataset.name][m])===stringify(a[m]))))
 }
 for(const [name,t] of Object.entries(themes)){
  const b=action(grid,'',()=>{
   change(()=>{Object.assign(a,clone(t));a.first=name==='Midnight'?'dark':'light'})
   editMode=a.first;draw();repaint()
  })
  b.dataset.name=name
  const chips=div(b,'chips')
  const p=name==='Midnight'?t.dark:t.light
  for(const c of ['bg','ink','solid','phage']){const dot=make('i');dot.style.background=p[c];chips.append(dot)}
  b.append(make('span',name))
 }
 updateSelected()
 pick(fields,a,'first','Start visitors in',{light:'Light mode',dark:'Dark mode'},()=>{editMode=a.first;draw();repaint()})
 const modes=div(fields,'seg editmode')
 for(const m of ['light','dark']){
  const b=action(modes,m==='dark'?'Edit dark colours':'Edit light colours',()=>{editMode=m;draw();repaint()})
  b.setAttribute('aria-pressed',String(m===editMode))
 }
 const p=a[editMode],warn=make('p');warn.className='alert';fields.append(warn)
 function contrast(){
  const values=['ink','muted','green','links'].filter(k=>['bg','soft'].some(b=>{const x=luminance(p[k]),y=luminance(p[b]);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)<4.5}))
  warn.hidden=!values.length;warn.textContent='Low contrast for '+values.map(k=>colourNames[k].toLowerCase()).join(', ')+'. Try a lighter or darker shade.'
 }
 contrast()
 for(const [key,label] of Object.entries(colourNames)){
  const row=div(fields,'colourRow'),sw=make('input'),hex=make('input')
  sw.type='color';sw.value=p[key];sw.setAttribute('aria-label',label+' colour')
  hex.value=p[key].toUpperCase();hex.spellcheck=false;hex.maxLength=7;hex.setAttribute('aria-label',label+' HEX');hex.dataset.key=key
  row.append(sw,make('span',label),hex)
  function set(v,origin){
   if(!/^#?[a-f\d]{6}$/i.test(v)){hex.setAttribute('aria-invalid','true');return}
   v='#'+v.replace('#','').toLowerCase();hex.removeAttribute('aria-invalid')
   change(()=>p[key]=v,origin);sw.value=v;if(origin===sw)hex.value=v.toUpperCase()
   repaint();contrast();updateSelected()
  }
  sw.oninput=()=>set(sw.value,sw);hex.oninput=()=>set(hex.value.trim(),hex)
  sw.onchange=()=>active=''
  hex.onblur=()=>{hex.value=p[key].toUpperCase();hex.removeAttribute('aria-invalid');active=''}
 }
 heading(fields,'Typography')
 const f=Object.fromEntries(Object.keys(fonts).map(k=>[k,k]))
 pick(fields,a,'heading','Heading font',f,repaint)
 slider(fields,a,'headSize','Heading size',80,115,repaint)
 pick(fields,a,'body','Body font',f,repaint)
 slider(fields,a,'bodySize','Body size',90,125,repaint)
 fields.append(make('p','Font settings apply to both modes. Check long headings in the phone preview before exporting.'))
}
async function encodePhoto(file){
 if(!file||!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>20*1024*1024)throw Error()
 const img=new Image(),url=URL.createObjectURL(file)
 try{
  img.src=url;await img.decode()
  const c=make('canvas'),ctx=c.getContext('2d')
  let factor=Math.min(1,1080/Math.max(img.naturalWidth,img.naturalHeight))
  for(let i=0;i<5;i++,factor*=.8){
   c.width=Math.max(1,Math.round(img.naturalWidth*factor));c.height=Math.max(1,Math.round(img.naturalHeight*factor))
   ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
   ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,c.width,c.height)
   const src=c.toDataURL('image/jpeg',.88)
   if(src.startsWith('data:image/jpeg;')&&src.length<500000)return src
  }
  throw Error()
 }finally{URL.revokeObjectURL(url)}
}
function photoControls(){
 const p=x.photo
 heading(fields,'Connect portrait')
 const row=div(fields,'photoRow')
 if(p.src){const img=make('img');img.src=p.src;img.alt='Selected portrait';row.append(img)}
 const picker=make('input');picker.type='file';picker.hidden=true;picker.accept='image/png,image/jpeg,image/webp';picker.id='portraitFile';row.append(picker)
 const add=action(row,p.src?'Replace photo':'Upload photo',()=>picker.click(),'primary')
 if(p.src)action(row,'Remove',()=>{change(()=>x.photo=clone(noPhoto));draw();preview()},'light danger')
 const msg=make('p','JPG, PNG or WebP up to 20 MB. The photo is resized here and saved inside the public page.');fields.append(msg)
 picker.onchange=async()=>{
  const f=picker.files[0];if(!f||photoBusy)return
  photoBusy=true;add.disabled=true;$('#export').disabled=true;msg.textContent='Preparing photo…'
  try{
   const src=await encodePhoto(f)
   if(!row.isConnected||x.photo!==p)return
   change(()=>x.photo={...noPhoto,shape:p.shape,src});draw();preview()
  }catch{msg.textContent='Could not open this image. Try a JPG, PNG or WebP under 20 MB.';msg.className='alert'}
  finally{photoBusy=false;add.disabled=false;$('#export').disabled=false;picker.value=''}
 }
 if(p.src){
  field(fields,p,'alt','Alternative text','','Portrait of '+x.name)
  pick(fields,p,'shape','Frame',{circle:'Circle',rect:'Portrait (4 × 5)'},()=>preview())
  const adjust=()=>pose(frame.contentDocument?.querySelector('.portrait'),p)
  slider(fields,p,'zoom','Zoom',100,200,adjust)
  slider(fields,p,'x','Horizontal focus',0,100,adjust)
  slider(fields,p,'y','Vertical focus',0,100,adjust)
 }
}
const $=s=>document.querySelector(s),all=(d,s)=>[...d.querySelectorAll(s)]
const blank=new DOMParser().parseFromString(new TextDecoder().decode(Uint8Array.from(atob($('#template').textContent),ch=>ch.charCodeAt(0))),'text/html')
const {render,make,luminance,pose,lookStyle}=rendering(document,blank)
const start=checked(JSON.parse(document.getElementById('initial').textContent))
const groups=['Introduction','Current research','Earlier research','Publications','About & timeline','LinkedIn updates','Contact','Research FAQ','Appearance']
const anchors=['#top','#research','.earlier','#publications','#about','#updates','#contact','#faq','#top']
let key=''
let x=clone(start),base=clone(start),section=0,undo=[],redo=[],timer,active='',wrote=true,ready=false,online=false
const frame=$('iframe'),fields=$('#fields')
function modal(title){
 $('#modal h2').textContent=title
 const area=$('#message');area.replaceChildren()
 if(!$('#modal').open)$('#modal').showModal()
 return area
}
$('#close').onclick=()=>$('#modal').close()
function action(parent,label,fn,cls=''){
 const b=make('button',label);b.className=cls;b.onclick=fn;parent.append(b);return b
}
function status(s,warn=false){$('#state').textContent=s;$('#state').style.color=warn?'#ffda99':''}
function persist(){
 try{localStorage.setItem(key,stringify({x,base}));wrote=true;status('Draft saved in this browser')}
 catch{wrote=false;status('Session only · Export a backup',true)}
}
function controls(){$('#undo').disabled=!undo.length;$('#redo').disabled=!redo.length}
function change(fn,identity){
 if(!identity||active!==identity){undo.push({x:clone(x),section});if(undo.length>40)undo.shift()}
 active=identity;redo=[];fn();controls();persist()
}
function swap(source,target){
 if(!source.length)return
 target.push({x:clone(x),section});const v=source.pop();x=v.x;section=v.section;active='';persist();draw();preview()
}
$('#undo').onclick=()=>swap(undo,redo);$('#redo').onclick=()=>swap(redo,undo);$('#save').onclick=()=>{persist();if(wrote)status('Draft saved · '+new Date().toLocaleTimeString())}
function focusPreview(sel=anchors[section]){
 const d=frame.contentDocument;if(!d?.body)return
 const faq=d.querySelector('#faq')
 if(sel==='#faq'){if(faq&&!faq.open)faq.showModal();return}
 if(faq?.open)faq.close()
 const node=d.querySelector(sel)
 if(node?.hidden&&sel==='#updates')return focusPreview('#contact')
 node?.scrollIntoView({behavior:'instant',block:'start'})
}
function preview(sel=anchors[section],preserve=false){
 clearTimeout(timer)
 const y=preserve?frame.contentWindow?.scrollY:0
 const dark=section===8?editMode==='dark':preserve?frame.contentDocument?.documentElement.classList.contains('dark'):x.look.first==='dark'
 const html=render(x)

 frame.onload=()=>{

  const d=frame.contentDocument
  if(!d?.querySelector('#night'))return
  d.addEventListener('click',e=>{
   const target=e.target.closest('a')?.getAttribute('href')
   if(target?.startsWith('#')){e.preventDefault();focusPreview(target)}
  })
  if(section===8)d.querySelector('#night').addEventListener('click',()=>{
   if(section!==8)return
   const mode=d.documentElement.classList.contains('dark')?'dark':'light'
   if(mode!==editMode){editMode=mode;draw()}
  })
  const wantDark=section===8?editMode==='dark':dark
  if(d.documentElement.classList.contains('dark')!==wantDark)d.querySelector('#night').click()
  if(section===8)repaint()
  if(section===6)pose(d.querySelector('.portrait'),x.photo)
  if(preserve&&sel!=='#faq')frame.contentWindow.scrollTo({top:y,behavior:'instant'})
  else focusPreview(sel)
 }
 frame.srcdoc=html
}
function full(on){
 $('#app').classList.toggle('wide',on);$('#expand').textContent=on?'← Back to editor':'Full preview'
 if(on&&matchMedia('(max-width:820px)').matches)preview()
}
$('#expand').onclick=()=>full(!$('#app').classList.contains('wide'))
$('#mobilePreview').onclick=()=>full(true)
for(const id of ['phone','screen'])$('#'+id).onclick=()=>{
 $('#stage').classList.toggle('phone',id==='phone')
 for(const k of ['phone','screen'])$('#'+k).setAttribute('aria-pressed',k===id)
 requestAnimationFrame(()=>focusPreview())
}
function field(root,obj,k,label,kind='',hint=''){
 const check=kind==='check',l=make('label',label),input=make(typeof kind==='number'?'textarea':kind==='jump'?'select':'input')
 l.className=check?'check':'field'
 if(check){input.type='checkbox';input.checked=obj[k];l.prepend(input)}
 else{
  if(kind==='jump')for(const [i,s] of ['No link','Current research','Selected publications'].entries())input.add(new Option(s,['','#research','#publications'][i]))
  if(typeof kind==='number')input.rows=kind
  else if(kind&&kind!=='jump')input.type=kind
  input.value=obj[k];input.placeholder=hint;l.append(input)
 }
 input.dataset.key=k
 input.onfocus=()=>{
  const d=frame.contentDocument
  const plain=['simple','plain','simpleQ','simpleA','bioPlain','term','definition'].includes(k)
  if(plain||['intro','summary','question','answer','bio'].includes(k))d?.querySelectorAll('.switch button')[+plain]?.click()
  const target=l.closest('details')?.dataset.anchor
  if(target)focusPreview(target)
 }
 input.onblur=()=>active=''
 input.oninput=()=>{
  change(()=>{obj[k]=check?input.checked:input.value},input)
  if(k==='show'){draw();preview();return}
  const summary=l.closest('details')?.querySelector('summary')
  if(summary&&['title','label','question'].includes(k)&&!(section===1&&k==='question'))summary.textContent=obj[k]||label
  clearTimeout(timer);timer=setTimeout(()=>preview(anchors[section],!check),420)
 }
 root.append(l)
}
function draw(openIndex=-1){
 controls();$('#section').value=section;fields.replaceChildren(make('h1',groups[section]));fields.scrollTop=0
 const f=(...args)=>field(fields,x,...args),note=t=>fields.append(make('p',t))
 function list(key,singular,items,min=1,max=Infinity,fixed=false){
  const arr=x[key]
  const refresh=i=>{draw(i);preview(fields.querySelector('details[open]')?.dataset.anchor||anchors[section])}
  arr.forEach((obj,i)=>{
   const det=make('details'),title=obj.title||obj.label||obj.question||singular+' '+(i+1)
   det.append(make('summary',title));det.open=i===openIndex
   const target=key==='themes'?'#chapter-'+(i+1):key==='papers'?'#'+obj.id:key==='timeline'?'.timeline':anchors[section]
   det.dataset.anchor=target
   det.ontoggle=()=>{if(det.open&&det.isConnected)focusPreview(target)}
   if(!fixed){
    const tools=make('div');tools.className='pair'
    for(const delta of [-1,1]){
     const j=i+delta
     action(tools,delta<0?'↑ Up':'↓ Down',()=>{change(()=>{[arr[i],arr[j]]=[arr[j],arr[i]]});refresh(j)}).disabled=j<0||j>=arr.length
    }
    action(tools,'Remove',()=>{if(confirm('Remove this '+singular.toLowerCase()+' from the draft?')){change(()=>arr.splice(i,1));refresh(-1)}},'danger').disabled=arr.length<=min
    det.append(tools)
   }
   for(const args of items)field(det,obj,...args)
   fields.append(det)
   if(det.open)fields.scrollTop=det.offsetTop-fields.offsetTop-8
  })
  if(!fixed&&arr.length<max)action(fields,'+ Add '+singular.toLowerCase(),()=>{
   const obj=Object.fromEntries(items.map(([k,_,type])=>[k,type==='check'?false:'']))
   if(key==='posts')obj.native=true
   if(key==='papers')obj.id='paper-'+Date.now()
   change(()=>arr.push(obj));refresh(arr.length-1)
   fields.querySelector('details[open] input,details[open] textarea')?.focus()
  },'add primary')
 }
 switch(section){
 case 0:
  f('name','Full name');f('role','Role');f('lab','Lab and institution');f('topic','Research area');f('heading','Headline',3);note('Use *asterisks* for italics in headings. Press Enter for a line break.')
  f('intro','Scientific introduction',5);f('simple','Plain language introduction',5);f('description','Search and sharing description',4);break
 case 1:
  f('research','Research heading',2);f('labText','Lab link label');f('labURL','Lab link','url')
  note('Each topic has a matching illustration. Keep the three topics in this order.')
  list('themes','Topic',[['label','Topic label'],['question','Scientific question',2],['answer','Scientific description',4],['simpleQ','Plain language question',2],['simpleA','Plain language description',4],['term','Glossary question'],['definition','Definition',3]],3,3,true);break
 case 2:
  list('earlier','Project',[['title','Project name'],['summary','Scientific description',5],['plain','Plain language description',5]],2,2,true);break
 case 3:
  note('Open a paper to edit it or change its position. The DOI updates the article link and citation.')
  list('papers','Paper',[['title','Paper title',3],['authors','Authors'],['year','Year'],['journal','Journal, volume and pages'],['credit','Author role'],['doi','DOI or DOI link'],['summary','Scientific summary',4],['plain','Plain language summary',4],['tag','Research topic'],['contribution','Personal contribution (optional)',3]]);break
 case 4:
  f('about','About heading',2);f('bio','Scientific biography',7);f('bioPlain','Plain language biography',7);f('cv','CV link (optional)','url','https://…')
  fields.append(make('h2','Academic journey'));list('timeline','Milestone',[['title','Milestone'],['detail','Description',2],['jump','Link to section','jump']]);break
 case 5:
  f('updates','Updates heading',2);f('show','Show LinkedIn updates','check')
  note(x.show?'Public posts open as embeds by default. Use the full post link or LinkedIn embed code. Visitors can switch to a card or open the post directly.':'Hidden posts stay in your local draft. They are excluded from the public file.')
  list('posts','Post',[['url','LinkedIn post URL or embed code',3],['title','Card title'],['body','Excerpt',3],['date','Date','date'],['native','Show embed when available','check']],0,3);break
 case 6:
  photoControls();
  f('connect','Contact heading',2);f('contact','Invitation',3);f('email','Professional email','email','name@example.org');f('profile','LinkedIn profile','url');note('These details appear publicly. Leave a field empty to omit it.');break
 case 8: design();break
 case 7:
  note('The floating phage button opens these questions. Link answers to a section such as #research or to an HTTPS address.')
  list('faq','Question',[['question','Question',2],['answer','Answer',4],['link','Optional link label'],['url','Link destination']]);break
 }
}
groups.forEach((t,i)=>$('#section').add(new Option('0'+(i+1)+'   /   '+t,i)))
$('#section').onchange=e=>{section=+e.target.value;if(section===8)editMode=x.look.first;draw();preview()}
function download(name,body){
 const a=make('a'),url=URL.createObjectURL(new Blob([body],{type:name.endsWith('.html')?'text/html;charset=utf-8':'application/json'}))
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function extract(body){
 const m=body.match(/<script id="v5" type="application\/json">([^<]*)<\/script>/)
 return checked(JSON.parse(m?m[1]:body))
}
function replace(data){
 change(()=>{x=clone(data)});$('#modal').close();draw();preview()
}
$('#files').onclick=()=>{
 const m=modal('Draft files')
 m.append(make('p','Save a backup to move your draft between browsers. It can include unpublished posts. Keep backups outside the public repository.'))
 action(m,'Download draft',()=>download('joash-draft.json',stringify(x)),'primary')
 action(m,'Download HTML',()=>download('index.html',render(x)))
 const picker=make('input');picker.type='file';picker.accept='.json,.html';picker.hidden=true;m.append(picker)
 const imp=action(m,'Import file',()=>picker.click());imp.style.marginLeft='6px'
 m.append(make('p','Import a draft JSON file or a public index.html exported from v5, v5.1 or v5.2.'))
 picker.onchange=async()=>{try{const file=picker.files[0];if(!file)return
  if(file.size>4000000)throw Error()
  const obj=extract(await file.text())
  if(confirm('Replace this draft with the selected file?'))replace(obj)
 }catch{m.append(make('p','Could not read that file. Choose a v5, v5.1 or v5.2 export or draft.'))}finally{picker.value=''}}
 action(m,online?'Restore GitHub version':'Restore original version',()=>{if(confirm('Replace the local draft? You can undo this step.'))replace(base)})
}
async function init(){
 $('main').inert=$('header').inert=true
 let local
 try{
  const source=await api('current')
  key='joash-v52:'+source.id
  revision=source.revision
  base=checked(source.data);online=true
  $('#signout').title='Signed in as @'+source.login
  $('#signout').disabled=false
 }catch(e){
  $('header').inert=false
  status('Unable to load repository',true)
  const m=modal('Editor unavailable');m.append(make('p',e.message))
  action(m,'Try again',()=>location.reload(),'primary')
  action(m,'Sign in again',()=>location.assign('/editor/login'))
  $('#close').hidden=true;$('#modal').oncancel=e=>e.preventDefault()
  return
 }
 try{const a=JSON.parse(localStorage.getItem(key));local={x:checked(a.x),base:checked(a.base)}}catch{}
 x=clone(base)
 let conflict=false
 if(local){
  if(!online||stringify(local.base)===stringify(base))x=local.x
  else if(stringify(local.x)!==stringify(local.base)&&stringify(JSON.parse(textFromExport(local.x)))!==stringify(base))conflict=true
  else if(stringify(JSON.parse(textFromExport(local.x)))===stringify(base))x=local.x
 }
 $('main').inert=$('header').inert=false
 status(local&&!conflict&&stringify(x)!==stringify(base)?'Local draft restored':online?'Loaded from GitHub':'Local preview · Drafts save here')
 draw();preview();ready=true
 if(conflict){
  const m=modal('The site has changed')
  m.append(make('p','This browser has a draft from a different version. Download a backup before choosing which version to edit.'))
  action(m,'Back up local draft',()=>download('joash-draft.json',stringify(local.x)))
  const row=make('div');row.className='row';row.style.marginTop='15px';m.append(row)
  action(row,'Edit site version',()=>{persist();$('#modal').close()},'primary')
  action(row,'Resume local draft',()=>replace(local.x))
  $('#close').hidden=true;$('#modal').oncancel=e=>e.preventDefault()
  $('#modal').onclose=()=>{$('#close').hidden=false;$('#modal').oncancel=null}
 }
}
function textFromExport(a){return render(a).match(/<script id="v5" type="application\/json">([^<]*)<\/script>/)[1]}
addEventListener('beforeunload',e=>{if(!wrote){e.preventDefault();e.returnValue=''}})

