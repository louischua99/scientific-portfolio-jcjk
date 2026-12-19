import {randomBytes,createHash,createCipheriv,createDecipheriv} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {publishable} from '../../studio/rules.mjs'

export const config={path:['/editor','/editor/*']}
const headers={
 'Cache-Control':'private, no-store, max-age=0',
 'Netlify-CDN-Cache-Control':'no-store',
 'X-Robots-Tag':'noindex, nofollow',
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'same-origin',
 'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; frame-src 'self' https://www.linkedin.com; connect-src 'self'; object-src 'none'; form-action 'self'; base-uri 'none'; frame-ancestors 'self'"
}
const html=(page,status=200)=>new Response(page,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
const json=(data,status=200)=>Response.json(data,{status,headers})
const cookieName='__Host-portfolio52'
const cookie=(value,age)=>cookieName+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age
const go=(location,value,age)=>new Response(null,{status:303,headers:{...headers,Location:location,'Set-Cookie':cookie(value,age)}})
const login=(message='',code=200)=>html(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Joash Chu · Portfolio editor</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;background:radial-gradient(ellipse at 75% 20%,#e0f0e9,#faf9f3 70%);color:#113638;font:16px/1.55 system-ui,sans-serif}main{padding:38px 30px;width:min(460px,100%)}svg{color:#006e66;display:block;margin-bottom:40px}small{font:600 12px monospace;text-transform:uppercase;letter-spacing:2px;color:#006e66}h1{font:normal clamp(38px,7vw,55px)/1.06 Georgia;letter-spacing:-.05em;margin:12px 0}p{color:#476160}a{color:#075c58;display:inline-block;font-size:14px}a.primary{display:block;width:100%;padding:14px 16px;text-align:center;border-radius:28px;background:#084f4c;color:white;text-decoration:none;margin:28px 0;font-weight:600}a:focus-visible{outline:3px solid orange;outline-offset:4px}</style></head>
<body><main><svg viewBox="0 0 40 48" width="48" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 2 31 8V20L20 26 9 20V8Z M9 8 20 14 31 8M20 14V26M17 25V35H23V25M17 29H23M17 32H23M18 35 9 32 3 44M22 35 31 32 37 44M19 35 14 38 12 46M21 35 26 38 28 46"/></svg><small>Joash Chu / Portfolio</small><h1>Portfolio editor</h1><p>${message||'Sign in with an authorised GitHub account to edit and publish this portfolio.'}</p>${code===503?'':'<a class="primary" href="/editor/login">Sign in with GitHub</a>'}<a href="/">← View public portfolio</a></main></body></html>`,code)
const nonce=()=>randomBytes(32).toString('base64url')
const sha=/^[0-9a-f]{40}$/
function seal(data,key){
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv)
 const payload=Buffer.concat([cipher.update(JSON.stringify(data)),cipher.final()])
 return Buffer.concat([iv,cipher.getAuthTag(),payload]).toString('base64url')
}
function openCookie(req,key){
 try{
  const raw=req.headers.get('Cookie')?.split(/;\s*/).find(c=>c.startsWith(cookieName+'='))
  if(!raw)return null
  const b=Buffer.from(raw.slice(cookieName.length+1),'base64url')
  const dec=createDecipheriv('aes-256-gcm',key,b.subarray(0,12))
  dec.setAuthTag(b.subarray(12,28))
  const obj=JSON.parse(Buffer.concat([dec.update(b.subarray(28)),dec.final()]).toString())
  return obj.expires>Date.now()?obj:null
 }catch{return null}
}
class Failure extends Error{constructor(code,msg){super(msg);this.code=code}}
const fail=(code,msg)=>{throw new Failure(code,msg)}
function settings(){
 const {PORTFOLIO_ORIGIN:origin,PORTFOLIO_REPO:repo,GH_CLIENT_ID:client,GH_CLIENT_SECRET:secret,SESSION_KEY:hex,EDITOR_IDS=''}=process.env
 const ids=EDITOR_IDS.split(',').map(v=>v.trim()).filter(Boolean)
 if(!/^https:\/\/[a-z0-9-]+\.netlify\.app$/.test(origin||'')||!/^[-\w]+\/[.\w-]+$/.test(repo||'')||!client||!secret||!(/^[a-f\d]{64}$/i.test(hex||''))||!ids.length||ids.length>2||ids.some(id=>!/^\d+$/.test(id)))return null
 return {origin,repo,client,secret,ids,key:Buffer.from(hex,'hex'),callback:origin+'/editor/callback'}
}
async function github(token,path,body){
 const r=await fetch('https://api.github.com'+path,{
  method:body?'PUT':'GET',redirect:'error',signal:AbortSignal.timeout(9000),
  headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','User-Agent':'Joash-Portfolio-5.2','Content-Type':'application/json'},
  body:body?JSON.stringify(body):undefined
 })
 if(r.status===401)fail(401,'Sign in again to continue. Your local draft is saved if browser storage is enabled.')
 if(r.status===409||r.status===422)fail(409,'GitHub rejected this revision. Download a draft backup, reload the editor and compare the latest version. Check branch rules if this continues.')
 if(r.status===404||r.status===403)fail(403,'Check the app installation, repository access, main branch and Contents permission on GitHub.')
 if(!r.ok)fail(502,'GitHub did not confirm the request. Reload before retrying a publish.')
 return r.json()
}
async function identity(token,cfg){
 const user=await github(token,'/user')
 if(!cfg.ids.includes(String(user.id)))fail(403,'This GitHub account is not authorised.')
 const repo=await github(token,'/repos/'+cfg.repo)
 if(repo.permissions?.push===false)fail(403,'This account needs write access to the repository.')
 return user
}
export default async function studio(req){
 const url=new URL(req.url),route=url.pathname.replace(/\/+$/,'')
 const browser=['/editor','/editor/login','/editor/callback'].includes(route)
 const error=(message,status)=>browser?login(message,status):json({error:message},status)
 try{
  const cfg=settings()
  if(!cfg)return error('Editor setup is incomplete. Check the six Netlify environment variables and redeploy.',503)
  if(url.origin!==cfg.origin)return error('Use the production editor address.',403)
  const post=route==='/editor/logout'||route==='/editor/publish'
  if(req.method!==(post?'POST':'GET'))return error('Method unavailable.',405)
  if(post&&(req.headers.get('Origin')!==cfg.origin||req.headers.get('X-Portfolio')!=='5.2'||req.headers.get('Content-Type')?.split(';')[0]!=='application/json'))return error('Reopen the editor from the production site.',403)
  if(route==='/editor/logout')return new Response(null,{status:204,headers:{...headers,'Set-Cookie':cookie('',0)}})
  const session=openCookie(req,cfg.key)
  if(route==='/editor/login'){
   const verifier=nonce(),state=nonce()
   const params=new URLSearchParams({client_id:cfg.client,redirect_uri:cfg.callback,state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'})
   return go('https://github.com/login/oauth/authorize?'+params,seal({verifier,state,expires:Date.now()+600000},cfg.key),600)
  }
  if(route==='/editor/callback'){
   const code=url.searchParams.get('code')
   if(!code||!session?.verifier||session.state!==url.searchParams.get('state'))return login('Sign-in was cancelled or timed out. Please try again.',400)
   const r=await fetch('https://github.com/login/oauth/access_token',{method:'POST',redirect:'error',signal:AbortSignal.timeout(9000),headers:{Accept:'application/json'},body:new URLSearchParams({client_id:cfg.client,client_secret:cfg.secret,redirect_uri:cfg.callback,code,code_verifier:session.verifier})})
   const result=await r.json()
   if(!r.ok||!result.access_token)return login('GitHub could not complete sign-in. Check the callback URL and client credentials.',401)
   const user=await identity(result.access_token,cfg)
   const age=Math.min(14400,result.expires_in||14400)
   return go('/editor',seal({id:String(user.id),login:user.login,token:result.access_token,expires:Date.now()+age*1000},cfg.key),age)
  }
  if(!session?.token||!cfg.ids.includes(session.id))return route==='/editor'?login():error('Sign in again to continue.',401)
  if(route==='/editor'){
   await identity(session.token,cfg)
   return html(readFileSync('studio/private.html','utf8'))
  }
  const git=(path,body)=>github(session.token,'/repos/'+cfg.repo+path,body)
  const target='/contents/portfolio.json'
  if(route==='/editor/history'){
   const page=Number(url.searchParams.get('page')||1)
   if(!Number.isSafeInteger(page)||page<1||page>1000)return error('Invalid page.',400)
   const list=await git('/commits?sha=main&path=portfolio.json&per_page=15&page='+page)
   return json(list.map(c=>({sha:c.sha,date:c.commit.author.date,title:c.commit.message.split('\n')[0].slice(0,120),author:c.author?.login||c.commit.author.name})))
  }
  if(route==='/editor/current'||route==='/editor/version'){
   const ref=route==='/editor/version'?url.searchParams.get('ref'):'main'
   if(ref!=='main'&&!sha.test(ref))return error('Invalid revision.',400)
   const file=await git(target+'?ref='+ref)
   if(file.encoding!=='base64'||!file.content)fail(422,'The portfolio file is too large or unreadable.')
   let data
   try{data=publishable(JSON.parse(Buffer.from(file.content,'base64').toString()))}
   catch{fail(422,'This version does not contain a compatible portfolio.')}
   return json({id:session.id,login:session.login,revision:file.sha,data})
  }
  if(route==='/editor/publish'){
   const raw=await req.text()
   if(Buffer.byteLength(raw)>1000000)return error('This draft is too large. Reduce the portrait size or text.',413)
   let data,rev
   try{
    const body=JSON.parse(raw);rev=body.revision
    if(!sha.test(rev)||typeof rev!=='string')throw Error()
    data=publishable(body.data)
   }catch{return error('Invalid portfolio data. Check the fields and reload the editor if needed.',400)}
   const content=JSON.stringify(data,null,2)+'\n'
   if(Buffer.byteLength(content)>940000)return error('Reduce the photo size or shorten the draft.',413)
   const current=await git(target+'?ref=main')
   if(current.sha!==rev)return error('Another version was saved. Back up your draft in Files, reload and compare before publishing.',409)
   if(Buffer.from(current.content,'base64').toString()===content)return json({unchanged:true,revision:rev})
   const done=await git(target,{message:'Update portfolio via editor (@'+session.login+')',branch:'main',sha:rev,content:Buffer.from(content).toString('base64')})
   return json({revision:done.content.sha,commit:done.commit.sha})
  }
  return error('Page not found.',404)
 }catch(e){
  if(e instanceof Failure)return error(e.message,e.code)
  return error('The editor could not confirm the request. Check the latest GitHub version before trying again.',502)
 }
}
