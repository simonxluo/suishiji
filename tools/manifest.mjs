import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
const previous=fs.readFileSync('release.sha256')
const paths=fs.readdirSync('public',{recursive:true,withFileTypes:true}).filter(f=>!f.isDirectory())
 .map(f=>path.relative('public',path.join(f.parentPath,f.name)).split(path.sep).join('/')).sort((a,b)=>{
  const x=a.split('/'),y=b.split('/')
  for(let i=0;i<Math.min(x.length,y.length);i++)if(x[i]!==y[i])return x[i]<y[i]?-1:1
  return x.length-y.length
 })
try{
 const manifest=paths.map(n=>{
   const fn='public/'+n
   if(!fs.lstatSync(fn).isFile())throw Error(n)
   return createHash('sha256').update(fs.readFileSync(fn)).digest('hex')+'  '+n+'\n'
 }).join('')
 fs.writeFileSync('release.sha256',manifest)
 execFileSync(process.execPath,['build.cjs','--check'],{stdio:'inherit'})
}catch(e){fs.writeFileSync('release.sha256',previous);throw e}
