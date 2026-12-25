import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const dist='../';
const art=fs.readFileSync(dist+'谷雨.png','base64');
let html=fs.readFileSync('play.html','utf8').replace('KEYART',()=>art).replace('DRAGONART',()=>fs.readFileSync(dist+'玄夷.png','base64')).replace('FRIENDART',()=>fs.readFileSync(dist+'同行.png','base64'));
fs.writeFileSync(dist+'岁时纪·谷雨.html',html);
