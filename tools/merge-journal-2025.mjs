import {readFileSync, writeFileSync} from 'node:fs';
import {randomBytes, webcrypto} from 'node:crypto';
import {createInterface} from 'node:readline/promises';
import {stdin as input, stdout as output} from 'node:process';

const [packetFile='assets/private-journal107/entries.enc.json', draftFile='data/journal-2025-content.json', outputFile='assets/private-journal107/entries.enc.updated.json'] = process.argv.slice(2);
const packet=JSON.parse(readFileSync(packetFile,'utf8'));
const draft=JSON.parse(readFileSync(draftFile,'utf8'));
if(packet.version!==1||packet.kdf!=='PBKDF2-SHA256') throw new Error('Unsupported journal packet.');
if(!draft?.year||!Array.isArray(draft.months)||!draft.months.length) throw new Error('Draft has no months.');
const rl=createInterface({input,output});
const code=(process.env.JOURNAL_ACCESS_CODE||await rl.question('Personal journal access code: ')).trim().toUpperCase();
rl.close();
if(!code) throw new Error('No access code supplied.');
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=s=>Uint8Array.from(Buffer.from(s,'base64'));
const b64str=b=>Buffer.from(b).toString('base64');
const material=await webcrypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveKey']);
const key=await webcrypto.subtle.deriveKey({name:'PBKDF2',salt:b64(packet.salt),iterations:packet.iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},true,['encrypt','decrypt']);
let data;
try {
  const clear=await webcrypto.subtle.decrypt({name:'AES-GCM',iv:b64(packet.iv),additionalData:enc.encode('personal-journal107:manifest')},key,b64(packet.body));
  data=JSON.parse(dec.decode(clear));
} catch { throw new Error('The access code did not decrypt the existing journal.'); }
if(data.version!==1||!Array.isArray(data.years)) throw new Error('Decrypted journal has an invalid shape.');
const ensurePhotos=month=>{
  if(!Array.isArray(month.photos))month.photos=[];
  while(month.photos.length<3){const n=month.photos.length+1;month.photos.push({id:`${draft.year}-${String(month.month).padStart(2,'0')}-${n}`,caption_zh:'',caption_en:''});}
  if(month.photos.length>3)month.photos=month.photos.slice(0,3);
};
let year=data.years.find(item=>item.year===draft.year);
if(!year){year={year:draft.year,months:[]};data.years.push(year);}
for(const entry of draft.months){
  if(!Number.isInteger(entry.month))continue;
  let month=year.months.find(item=>item.month===entry.month);
  if(!month){month={month:entry.month,photos:[]};year.months.push(month);}
  ensurePhotos(month);
  for(const field of ['title_zh','title_en','note_zh','note_en'])if(typeof entry[field]==='string')month[field]=entry[field];
  if(entry.analysis)month.analysis=entry.analysis;
}
year.months.sort((a,b)=>a.month-b.month);
data.years.sort((a,b)=>a.year-b.year);
const iv=randomBytes(12);
const body=await webcrypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('personal-journal107:manifest')},key,enc.encode(JSON.stringify(data)));
const updated={version:1,iv:b64str(iv),body:b64str(new Uint8Array(body)),kdf:packet.kdf,iterations:packet.iterations,salt:packet.salt};
writeFileSync(outputFile,JSON.stringify(updated));
console.log(`Wrote ${outputFile}; merged ${draft.months.length} months for ${draft.year}.`);
