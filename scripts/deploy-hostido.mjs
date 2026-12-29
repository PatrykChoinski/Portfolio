import {readFileSync} from 'node:fs';
import {X509Certificate} from 'node:crypto';
import {rootCertificates} from 'node:tls';
import {Client} from 'basic-ftp';
import {readdir,readFile} from 'node:fs/promises';
import {resolve,relative} from 'node:path';
import {pathToFileURL} from 'node:url';
import {Writable} from 'node:stream';
export function hostidoTlsOptions(){
 const certificates=readFileSync(new URL('./certificates/hostido-intermediates.pem',import.meta.url),'utf8').match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g);
 const [intermediate,cross]=certificates.map(pem=>new X509Certificate(pem));
 const trusted=rootCertificates.some(pem=>cross.verify(new X509Certificate(pem).publicKey));
 if(!trusted||!intermediate.verify(cross.publicKey)||[intermediate,cross].some(c=>Date.now()<Date.parse(c.validFrom)||Date.now()>Date.parse(c.validTo)))throw new Error('Hostido intermediate CA chain must be refreshed from Let\'s Encrypt.');
 return {rejectUnauthorized:true,minVersion:'TLSv1.2',servername:'host150631.hostido.net.pl',ca:[...rootCertificates,...certificates]};
}
export function hostidoConfig(env=process.env){
 const user=env.HOSTIDO_FTP_USERNAME,password=env.HOSTIDO_FTP_PASSWORD;
 if(!user||!password)throw new Error('Add HOSTIDO_FTP_USERNAME and HOSTIDO_FTP_PASSWORD in repository Actions secrets. Use an FTP account restricted to the domain public_html directory.');
 return {host:'host150631.hostido.net.pl',port:21,user,password,secure:true,secureOptions:hostidoTlsOptions()};
}
export async function deployHostido({directory='dist',env=process.env,client=new Client(60000),done=new Set()}={}){
 try{
  const config=hostidoConfig(env),root=resolve(directory);
  for(const file of ['index.html','src/app.mjs','public/cv/Patryk-Choinski-CV.pdf','public/cv/Patryk-Choinski-CV-EN.pdf'])await readFile(resolve(root,file));
  const files=await readdir(root,{recursive:true,withFileTypes:true});
  if(files.some(file=>file.isSymbolicLink()))throw new Error('Deployment artifact must not contain symbolic links.');
  const uploads=files.filter(file=>file.isFile()).map(file=>({local:resolve(file.parentPath,file.name),remote:relative(root,resolve(file.parentPath,file.name)).replaceAll('\\','/')}));
  // Upload entry HTML last, so it references assets already present on the server.
  uploads.sort((a,b)=>Number(a.remote==='index.html')-Number(b.remote==='index.html')||a.remote.localeCompare(b.remote));
  client.ftp.verbose=false;
  await client.access(config);await client.cd('/');
  const entries=await client.list();
  if(entries.some(entry=>['domains','imap','Maildir','public_html','public_ftp'].includes(entry.name)))throw Object.assign(new Error('FTP account must be restricted to the domain public_html directory.'),{code:'HOSTIDO_DIRECTORY'});
  const created=new Set();
  for(const file of uploads){
   if(done.has(file.remote))continue; // Already sent by an earlier attempt of this run.
   const parts=file.remote.split('/');parts.pop();const folder=parts.join('/');
   if(folder&&!created.has(folder)){await client.ensureDir('/'+folder);await client.cd('/');created.add(folder);}
   await client.uploadFrom(file.local,file.remote);done.add(file.remote);
  }
  console.log(`Uploaded ${uploads.length} files to patrykchoinski.eu over FTPS.`);
 }finally{client.close();}
}
// Hostido's server-level anti-bot sometimes answers CI runner IPs with a JS challenge page instead of our files.
export function isHostingChallenge(type,body){
 return /text\/html/i.test(type||'')&&!/<html lang="pl"/i.test(body)&&/<script nonce=/i.test(body);
}
// Read published files back over FTPS and compare them byte for byte with the build.
export async function verifyHostidoUpload({directory='dist',env=process.env,client=new Client(60000),files=['index.html','src/app.mjs','.htaccess']}={}){
 try{
  const root=resolve(directory);
  await client.access(hostidoConfig(env));
  for(const file of files){
   const chunks=[];
   await client.downloadTo(new Writable({write(chunk,_,done){chunks.push(chunk);done();}}),'/'+file);
   if(!Buffer.concat(chunks).equals(await readFile(resolve(root,file))))throw new Error('Published file differs from build: '+file);
  }
  console.log(`FTPS read-back verified ${files.length} files on patrykchoinski.eu.`);
 }finally{client.close();}
}
// Hostido rejects roughly every second FTPS session with 425, so allow enough fresh connections to get through.
export async function publishWithRetries(operation,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
 for(let attempt=1;attempt<=8;attempt++){
  try{return await operation();}catch(error){
   if(error?.code!==425||attempt===8)throw error;
   console.warn('Retrying temporary FTPS data-channel error (425), attempt '+attempt+' of 8 failed.');await pause(attempt*3000);
  }
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const done=new Set();
 publishWithRetries(()=>deployHostido({done})).catch(error=>{const code=String(error?.code||'UNKNOWN');console.error(`Hostido error code: ${/^(?:[0-9]{3}|[A-Z_]{2,60})$/.test(code)?code:'UNKNOWN'}`);if(error?.code===425){let detail=String(error.message);for(const value of [process.env.HOSTIDO_FTP_USERNAME,process.env.HOSTIDO_FTP_PASSWORD])if(value)detail=detail.split(value).join('[redacted]');console.error('FTPS data channel: '+detail.replace(/[\r\n]/g,' ').slice(0,300));}console.error('Hostido deployment failed. Check Actions secrets, the FTP account directory, TLS certificate and connection. Credentials are not logged.');process.exitCode=1;});
}
