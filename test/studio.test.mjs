import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import studio from '../netlify/functions/studio.mjs'
import {publishable} from '../studio/rules.mjs'
const origin='https://preview-example.netlify.app',repo='owner/project'
const file=readFileSync('portfolio.json','utf8')
const data=JSON.parse(file)
const env={PORTFOLIO_ORIGIN:origin,PORTFOLIO_REPO:repo,GH_CLIENT_ID:'mock',GH_CLIENT_SECRET:'mock',EDITOR_IDS:'2,3',SESSION_KEY:randomBytes(32).toString('hex')}
Object.assign(process.env,env)
let id=2,writes=0,canWrite=true
const get=(path,cookie='',body,source=origin)=>studio(new Request(origin+'/editor'+path,{method:body?'POST':'GET',headers:{Cookie:cookie,Origin:source,'X-Portfolio':'5.2','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}))
const token=r=>r.headers.get('set-cookie').split(';')[0]
const current='a'.repeat(40),next='b'.repeat(40)
global.fetch=async (url,opt)=>{
 if(url==='https://github.com/login/oauth/access_token'){
  assert.ok(opt.body.get('code_verifier'))
  return Response.json({access_token:'temporary-test-access'})
 }
 assert.equal(opt.headers.Authorization,'Bearer temporary-test-access')
 const path=new URL(url).pathname
 if(path==='/user')return Response.json({id,login:'mock'})
 if(path==='/repos/'+repo)return Response.json({permissions:{push:canWrite}})
 if(path==='/repos/'+repo+'/commits')return Response.json([{sha:next,commit:{author:{date:'2026-12-01'},message:'History'}}])
 assert.equal(path,'/repos/'+repo+'/contents/portfolio.json')
 if(opt.method==='PUT'){
  const req=JSON.parse(opt.body)
  assert.equal(req.branch,'main');assert.equal(req.sha,current)
  const body=JSON.parse(Buffer.from(req.content,'base64'))
  assert.equal(body.name,'Updated')
  assert.deepEqual(body.posts,[])
  writes++;return Response.json({commit:{sha:next},content:{sha:next}})
 }
 return Response.json({sha:current,encoding:'base64',content:Buffer.from(file).toString('base64')})
}
async function login(){
 const r=await get('/login')
 assert.equal(r.status,303)
 const url=new URL(r.headers.get('location'))
 assert.equal(url.searchParams.get('code_challenge_method'),'S256')
 assert.equal(url.searchParams.get('redirect_uri'),origin+'/editor/callback')
 const state=url.searchParams.get('state')
 assert.equal((await get('/callback?code=x&state=wrong',token(r))).status,400)
 return get('/callback?code=x&state='+state,token(r))
}
test('only the static portfolio and release marker are public',()=>{
 assert.deepEqual(readdirSync('dist').sort(),['index.html','release.json'])
 assert.ok(!readFileSync('dist/index.html','utf8').includes('Confirm publish'))
 assert.deepEqual(publishable(data),data)
})
test('unauthorised, unconfigured, and read-only accounts cannot edit',async()=>{
 assert.match(await (await get('')).text(),/Sign in with GitHub/)
 assert.equal((await get('/current')).status,401)
 assert.equal((await get('/publish','',{})).status,401)
 process.env.SESSION_KEY=''
 assert.equal((await get('')).status,503)
 process.env.SESSION_KEY=env.SESSION_KEY
 id=4;assert.equal((await login()).status,403)
 id=2;canWrite=false;assert.equal((await login()).status,403);canWrite=true
})
test('both editors, history, validation, conflict, publish, logout',async()=>{
 for(id of [2,3]){
  const r=await login();assert.equal(r.status,303)
  assert.match(r.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Lax/)
  const c=token(r)
  const page=await (await get('',c)).text()
  assert.match(page,/Confirm publish/);assert.ok(!page.includes('temporary-test-access'))
  assert.equal((await get('/current',c)).status,200)
  assert.equal((await (await get('/history',c)).json())[0].sha,next)
  assert.equal((await get('/version?ref='+next,c)).status,200)
  assert.equal((await get('/publish',c,{},'https://other.example')).status,403)
  assert.equal((await get('/publish',c,{revision:current,data:{}})).status,400)
  assert.equal((await get('/publish',c,{revision:next,data})).status,409)
  assert.equal((await (await get('/publish',c,{revision:current,data})).json()).unchanged,true)
  const edit={...data,show:false,name:'Updated'}
  assert.equal((await (await get('/publish',c,{revision:current,data:edit})).json()).commit,next)
  assert.match((await get('/logout',c,{})).headers.get('set-cookie'),/Max-Age=0/)
 }
 assert.equal(writes,2)
})
