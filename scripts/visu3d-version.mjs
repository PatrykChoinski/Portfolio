import {mkdir,writeFile} from 'node:fs/promises';
import {interactiveDemos} from '../src/data.mjs';

// Codzienny build (cron w CI) pobiera ostatni commit aplikacji 3D, żeby iframe ładował jej najnowszą wersję.
export async function refreshVisu3dVersion(output='dist/public/visu3d-version.json'){
 try{
  const r=await fetch(`https://api.github.com/repos/${interactiveDemos.visu.repo}/commits?per_page=1`,{headers:{Accept:'application/vnd.github+json',...((process.env.ACTIVITY_TOKEN||process.env.GITHUB_TOKEN)?{Authorization:`Bearer ${process.env.ACTIVITY_TOKEN||process.env.GITHUB_TOKEN}`}:{})},signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new Error('GitHub returned '+r.status);
  const [row]=await r.json();
  await mkdir('dist/public',{recursive:true});
  await writeFile(output,JSON.stringify({sha:row.sha,date:row.commit.committer.date,checkedAt:new Date().toISOString()}));
  console.log('Visu3D version '+row.sha.slice(0,7));
 }catch(e){console.warn('Visu3D version unavailable: '+e.message);}
}
