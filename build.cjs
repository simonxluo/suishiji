const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process')
process.chdir(__dirname)
const inputs=fs.readFileSync('release.sha256','utf8').trim().split('\n')
const seen=new Set()
const stage=fs.mkdtempSync('.checked-')
try{
 for(const line of inputs){
  const hit=line.match(/^([0-9a-f]{64})  ((?:[a-z0-9-]+\.html|river\.mp3|type\/(?:OFL\.txt|title\.woff2)|gallery\.(?:css|js)|art\/[0-9]{2}s?\.webp|portrait\/[a-z-]+\.webp|motion\/[a-z]+\.mp4))$/)
  if(!hit||seen.has(hit[2]))throw Error('bad manifest')
  const [,sha,name]=hit,input='public/'+name
  if(fs.realpathSync(input)!==path.resolve(input)||!fs.statSync(input).isFile())throw Error('invalid source')
  const data=fs.readFileSync(input)
  if(crypto.createHash('sha256').update(data).digest('hex')!==sha)throw Error('content mismatch')
  if(/\.(html|js|css)$/.test(name)&&/(?:\/Users\/|\/root\/|提示词|评审|出图|私钥|password|api[_-]?key|https?:\/\/)/i.test(data.toString()))throw Error('private content')
  fs.mkdirSync(path.dirname(stage+'/'+name),{recursive:true,mode:0o755})
  fs.writeFileSync(stage+'/'+name,data,{mode:0o644})
  seen.add(name)
 }
 for(const [pattern,count] of [[/^motion\//,16],[/^portrait\//,31],[/^art\//,67],[/^river\.mp3$/,1],[/^index\.html$/,1],[/^gallery\./,2],[/^type\//,2]])if([...seen].filter(x=>pattern.test(x)).length!==count)throw Error('incomplete release')
 fs.chmodSync(stage,0o755)
 if(process.argv.includes('--check'))console.log('checked',seen.size)
 else if(!fs.existsSync('dist'))fs.renameSync(stage,'dist')
 else if(process.platform!=='linux'){
  const previous=fs.mkdtempSync('.checked-old-')
  fs.renameSync('dist',previous+'/dist')
  try{fs.renameSync(stage,'dist')}
  catch(err){fs.renameSync(previous+'/dist','dist');throw err}
  fs.rmSync(previous,{recursive:true,force:true})
 }
 else cp.execFileSync('/usr/bin/python3',['-c','import ctypes as c,sys,os;lib=c.CDLL(None,use_errno=True);r=lib.renameat2(-100,os.fsencode(sys.argv[1]),-100,b"dist",2);sys.exit(0 if r==0 else 1)',stage])
}finally{if(fs.existsSync(stage))fs.rmSync(stage,{recursive:true,force:true})}
