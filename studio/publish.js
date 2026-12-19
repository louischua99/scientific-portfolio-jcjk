let revision='',busy=false,poll=0
const api=async(path,body)=>{
 let res,data
 try{
  res=await fetch('/editor/'+path,{method:body?'POST':'GET',cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(26000),
    headers:body?{'Content-Type':'application/json','X-Portfolio':'5.2'}:{},body:body?JSON.stringify(body):undefined})
  if(res.status===204)return
  data=await res.json()
 }catch{throw Error('Could not confirm the request. Check your connection and reload before retrying a publish.')}
 if(!res.ok)throw Object.assign(Error(data.error||'Request failed.'),{code:res.status})
 return data
}
function showError(m,e){
 const msg=make('p',e.message);msg.className='alert';m.replaceChildren(msg)
 if(e.code===401)action(m,'Sign in again',()=>location.assign('/editor/login'),'primary')
 else action(m,'Reload editor',()=>location.reload())
 action(m,'Download draft',()=>download('joash-draft.json',stringify(x)))
}
function lock(value){
 busy=value;$('#close').disabled=value
}
$('#modal').addEventListener('cancel',e=>{if(busy)e.preventDefault()})
function watch(commit,m){
 clearTimeout(poll)
 const out=make('p','Waiting for Netlify to publish the update…');out.setAttribute('role','status')
 m.append(out)
 const start=Date.now()
 async function probe(){
  let deployed=false
  try{
   const res=await fetch('/release.json?v='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(6000)})
   deployed=res.ok&&(await res.json()).commit===commit
  }catch{}
  if(deployed){
   out.textContent='Live on Netlify. Open the site to review your changes.'
   status('Live · '+commit.slice(0,7))
  }else if(Date.now()-start>150000){
   out.textContent='GitHub saved this revision. The live update is unconfirmed. Check Netlify → Deploys for a pending review or build error.'
   status('Check Netlify deploys',true)
  }else poll=setTimeout(probe,6000)
 }
 poll=setTimeout(probe,3500)
}
function openSite(m){
 const a=make('a','View public site ↗');a.href='/';a.target='_blank';a.rel='noopener';a.className='button';m.append(a)
}
$('#export').onclick=()=>{
 if(!ready||busy||photoBusy)return
 const issue=problem(x)
 if(issue){
  const m=modal('Review your draft');m.append(make('p',issue[1]))
  action(m,'Edit '+groups[issue[0]],()=>{$('#modal').close();section=issue[0];full(false);draw(issue[2]);preview()},'primary')
  return
 }
 const data=publishable(x)
 const changes=[['Introduction','name role lab topic heading intro simple description'],['Research','research labText labURL themes earlier'],['Publications','papers'],['About','about bio bioPlain timeline cv'],['LinkedIn','show posts updates'],['Contact','connect contact profile email photo'],['FAQ','faq'],['Appearance','look']]
 .filter(([_,keys])=>keys.split(' ').some(k=>stringify(data[k])!==stringify(base[k]))).map(([title])=>title)
 if(!changes.length){
  const m=modal('No changes to publish')
  m.append(make('p','The public content in this draft matches the GitHub revision loaded in the editor.'));openSite(m);return
 }
 const m=modal('Publish changes?')
 m.append(make('p','This updates the public portfolio and creates a new version in GitHub.'))
 const list=make('ul');list.className='changes';for(const label of changes)list.append(make('li',label));m.append(list)
 if(!x.show&&x.posts.length)m.append(make('p','Hidden posts will stay in the local draft.'))
 action(m,'Confirm publish',async()=>{
  lock(true)
  m.replaceChildren(make('p','Saving this version to GitHub…'))
  try{
   const result=await api('publish',{revision,data})
   revision=result.revision;base=data;persist()
   $('#modal h2').textContent=result.unchanged?'Already saved':'Saved to GitHub'
   m.replaceChildren()
   if(result.commit){
    status('Deploying · '+result.commit.slice(0,7))
    m.append(make('p','Version '+result.commit.slice(0,7)+' is committed. You can close this window while the site builds.'))
    watch(result.commit,m)
   }
   openSite(m)
  }catch(e){$('#modal h2').textContent='Check publication';showError(m,e)}
  finally{lock(false)}
 },'primary')
 action(m,'Cancel',()=>$('#modal').close())
}
let requestID=0
async function historyPage(page){
 const m=modal('Version history'),id=++requestID
 m.append(make('p','Loading versions…'))
 try{
  const versions=await api('history?page='+page)
  if(id!==requestID||!$('#modal').open)return
  m.replaceChildren(make('p','Restore a revision as a local draft, review it, then publish to create a new version.'))
  if(!versions.length)m.append(make('p','No more revisions.'))
  for(const v of versions){
   const row=div(m,'revision'),desc=div(row,'version')
   desc.append(make('b',v.title),make('small',new Date(v.date).toLocaleString()+' · '+v.author+' · '+v.sha.slice(0,7)))
   action(row,'Restore',async()=>{
    if(!confirm('Replace your current draft with '+v.sha.slice(0,7)+'? The live site will stay unchanged.'))return
    lock(true);m.replaceChildren(make('p','Loading draft…'))
    try{const result=await api('version?ref='+v.sha);section=0;replace(checked(result.data));status('Restored draft · Review before publishing')}
    catch(e){showError(m,e)}finally{lock(false)}
   })
  }
  if(page>1)action(m,'Newer',()=>historyPage(page-1))
  if(versions.length===15)action(m,'Older',()=>historyPage(page+1))
 }catch(e){if(id===requestID)showError(m,e)}
}
$('#modal').addEventListener('close',()=>requestID++)
$('#history').onclick=()=>historyPage(1)
$('#signout').onclick=()=>{
 const m=modal('Sign out?')
 m.append(make('p','This ends your editor session. Your GitHub account stays signed in. Clear the local draft if this is a shared computer.'))
 const label=make('label','Clear this browser’s saved draft'),box=make('input')
 box.type='checkbox';label.className='check';label.prepend(box);m.append(label)
 action(m,'Sign out',async()=>{
  lock(true)
  try{
   await api('logout',{})
   if(box.checked&&key)try{localStorage.removeItem(key)}catch{}
   location.replace('/editor')
  }catch(e){showError(m,e)}finally{lock(false)}
 },'primary')
}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
init()
