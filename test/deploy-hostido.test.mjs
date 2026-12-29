import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,sep} from 'node:path';
import {deployHostido,hostidoConfig,isHostingChallenge,verifyHostidoUpload} from '../scripts/deploy-hostido.mjs';
const env={HOSTIDO_FTP_USERNAME:'test-user',HOSTIDO_FTP_PASSWORD:'test-password'};
test('Hostido requires explicit credentials and verified TLS',()=>{
 assert.throws(()=>hostidoConfig({}),/HOSTIDO_FTP_USERNAME/);
 const config=hostidoConfig(env);assert.equal(config.host,'host150631.hostido.net.pl');assert.equal(config.port,21);assert.equal(config.secure,true);assert.equal(config.secureOptions.rejectUnauthorized,true);
});
test('Hostido uploads only the built artifact, preserves remote files and publishes homepage last',async()=>{
 const root=await mkdtemp(resolve(tmpdir(),'portfolio-hostido-'));
 try{
  const expected=['index.html','src/app.mjs','public/cv/Patryk-Choinski-CV.pdf','public/cv/Patryk-Choinski-CV-EN.pdf','.nojekyll'];
  for(const file of expected){await mkdir(resolve(root,file,'..'),{recursive:true});await writeFile(resolve(root,file),'test');}
  const uploads=[],calls=[];
  const client={ftp:{},list:async()=>[{name:'cgi-bin'}],access:async config=>calls.push(config),cd:async path=>calls.push(path),ensureDir:async path=>calls.push(path),uploadFrom:async(local,remote)=>uploads.push({local,remote}),close:()=>calls.push('closed')};
  await deployHostido({directory:root,env,client});
  assert.deepEqual(uploads.map(f=>f.remote).sort(),expected.sort());assert.equal(uploads.at(-1).remote,'index.html');assert.ok(uploads.every(f=>f.local.startsWith(root+sep)));assert.equal(calls.at(-1),'closed');
  const broad={...client,list:async()=>[{name:'domains'}],uploadFrom:async()=>assert.fail('Must not upload into hosting account root')};await assert.rejects(deployHostido({directory:root,env,client:broad}),{code:'HOSTIDO_DIRECTORY'});
  const sent=[],done=new Set();let fail=true;const flaky={...client,uploadFrom:async(local,remote)=>{if(sent.length===2&&fail){fail=false;throw Object.assign(new Error('data'),{code:425});}sent.push(remote);}};
  await assert.rejects(deployHostido({directory:root,env,client:flaky,done}),{code:425});await deployHostido({directory:root,env,client:flaky,done});
  assert.deepEqual([...sent].sort(),expected.sort());assert.equal(sent.at(-1),'index.html');
  let closed=false;await assert.rejects(deployHostido({directory:root,env:{},client:{close:()=>closed=true}}),/Actions secrets/);assert.equal(closed,true);
 }finally{assert.ok(root.startsWith(resolve(tmpdir())+sep+'portfolio-hostido-'));await rm(root,{recursive:true,force:true});}
});

test('temporary FTPS data failures retry with fresh attempts but authentication failures stop',async()=>{
 const {publishWithRetries}=await import('../scripts/deploy-hostido.mjs');let attempts=0;
 assert.equal(await publishWithRetries(async()=>{attempts++;if(attempts<8)throw {code:425};return 'published';},async()=>{}),'published');assert.equal(attempts,8);
 attempts=0;await assert.rejects(publishWithRetries(async()=>{attempts++;throw {code:425};},async()=>{}),{code:425});assert.equal(attempts,8);
 attempts=0;await assert.rejects(publishWithRetries(async()=>{attempts++;throw Object.assign(new Error('Login failed'),{code:530});},async()=>{}),{code:530});assert.equal(attempts,1);
});
test('Hostido anti-bot challenge is recognised, our own pages and JS are not',()=>{
 const challenge='<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf8"> <script nonce="abc=="> (function(){})';
 assert.equal(isHostingChallenge('text/html',challenge),true);
 assert.equal(isHostingChallenge('text/html','<!doctype html><html lang="pl"><head><script nonce="x"></script>'),false);
 assert.equal(isHostingChallenge('text/javascript',challenge),false);
 assert.equal(isHostingChallenge('text/html','<html lang="en"><body>404</body>'),false);
});
test('FTPS read-back passes on identical files and fails on a difference',async()=>{
 const root=await mkdtemp(resolve(tmpdir(),'portfolio-readback-'));
 try{
  await writeFile(resolve(root,'index.html'),'same');
  const make=content=>({access:async()=>{},close:()=>{},downloadTo:async(stream)=>{await new Promise(r=>stream.write(Buffer.from(content),r));}});
  await verifyHostidoUpload({directory:root,env,client:make('same'),files:['index.html']});
  await assert.rejects(verifyHostidoUpload({directory:root,env,client:make('other'),files:['index.html']}),/differs/);
 }finally{await rm(root,{recursive:true,force:true});}
});
