// Stage 10: projects/achievements require hero photographs. Collaboration media is optional.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';
import matter from 'gray-matter';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const compiled=ts.transpileModule(fs.readFileSync(path.join(root,'src/data/projects.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const exports={};vm.runInNewContext(compiled,{exports});
const stories=exports.PROJECTS.map(p=>({domain:'project',id:p.id,images:p.images}));
for(const domain of ['achievement','collaboration']){
 const dir=path.join(root,'public/content',domain+'s');
 for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.md')&&!n.startsWith('_'))){
  const {data}=matter(fs.readFileSync(path.join(dir,name),'utf8'));
  stories.push({domain,id:data.id||data.slug||name.slice(0,-3),images:data.images||[]});
 }
}
const errors=stories.filter(s=>s.domain!=='collaboration'&&!s.images.some(value=>{
 const src=String(value?.src||value||'').split('#')[0].trim();
 if(!src)return false;
 if(/^https?:\/\//i.test(src))return true; // Remote availability requires Stage 10 host verification.
 const file=path.resolve(root,'public',src.replace(/^\//,''));
 return file.startsWith(path.join(root,'public')+path.sep)&&fs.existsSync(file);
})).map(({domain,id})=>({stage:10,severity:'error',code:'MISSING_HERO_IMAGE',domain,id,message:'Published projects and achievements require at least one hero photograph. Their compact text fallback is defensive only.'}));
const result={stories:stories.length,errors};
const report=process.argv.indexOf('--report');if(report>=0)fs.writeFileSync(path.resolve(process.argv[report+1]),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));process.exitCode=errors.length?1:0;
