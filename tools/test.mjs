import {mkdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {setTimeout as sleep} from 'node:timers/promises'
mkdirSync('test-results',{recursive:true})
async function run(name,...args){
 const proc=spawn(process.execPath,['tests/'+name+'.mjs',...args],{stdio:'inherit'})
 const [code]=await once(proc,'exit')
 if(code!==0)throw new Error(name+' failed')
}
if(process.argv[2]==='archive'){
 for(const name of ['guyu','testAtlas','checkDebt'])await run(name)
}else{
 await run('gallery')
 const socket=createServer().listen(0,'127.0.0.1')
 await once(socket,'listening')
 const port=socket.address().port
 await new Promise(resolve=>socket.close(resolve))
 const base='http://127.0.0.1:'+port+'/'
 const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory','public'],{stdio:'ignore'})
 try{
  for(let i=0;i<60;i++){
   if(server.exitCode!==null)throw Error('Local HTTP server failed')
   if(await fetch(base,{method:'HEAD'}).then(r=>r.ok).catch(()=>false))break
   await sleep(80)
  }
  await run('gallery',base)
 }finally{server.kill()}
}
