import{get,set}from'idb-keyval';
import{categories,type Memory,type YearbookState}from'../types';
import{sampleMemories}from'../data/sample';
const KEY='myyear-yearbook-v4';

export const initial=():YearbookState=>({yearTitle:'2026',memories:[],theme:'dark',onboardingDismissed:false,sampleMode:false});

function validMemory(memory:unknown):memory is Memory{
 if(!memory||typeof memory!=='object'||Array.isArray(memory))return false;
 const item=memory as Record<string,unknown>;
 if(typeof item.id!=='string'||!item.id.trim()||item.id.length>120)return false;
 if(typeof item.title!=='string'||!item.title.trim()||item.title.length>120)return false;
 if(!validDate(item.date)||typeof item.category!=='string'||!categories.includes(item.category as Memory['category']))return false;
 if(typeof item.note!=='string'||item.note.length>5000)return false;
 if(item.image!==undefined&&(typeof item.image!=='string'||item.image.length>10*1024*1024||!(item.image.startsWith('data:image/')||item.image.startsWith('https://')||item.image.startsWith('http://'))))return false;
 if(item.mood!==undefined&&(typeof item.mood!=='string'||item.mood.length>60))return false;
 if(item.song!==undefined&&(typeof item.song!=='string'||item.song.length>120))return false;
 return true;
}

function normalizeMemories(value:unknown):Memory[]{
 if(!Array.isArray(value))return[];
 const ids=new Set<string>();
 return value.filter((memory):memory is Memory=>{
  if(!validMemory(memory)||ids.has(memory.id))return false;
  ids.add(memory.id);
  return true;
 }).map(memory=>({...memory}));
}

function normalizeState(value:unknown):YearbookState{
 const base=initial();
 if(!value||typeof value!=='object'||Array.isArray(value))return base;
 const saved=value as Record<string,unknown>;
 const yearTitle=typeof saved.yearTitle==='string'&&saved.yearTitle.trim()&&saved.yearTitle.length<=80?saved.yearTitle.trim():base.yearTitle;
 return{
  ...base,
  yearTitle,
  memories:normalizeMemories(saved.memories),
  theme:saved.theme==='light'?'light':'dark',
  onboardingDismissed:saved.onboardingDismissed===true,
  sampleMode:saved.sampleMode===true,
  ...(typeof saved.lastBackup==='string'&&!Number.isNaN(Date.parse(saved.lastBackup))?{lastBackup:saved.lastBackup}:{})
 };
}

const FALLBACK_KEY='myyear-yearbook-fallback-v1';

export async function loadState(){
 try{
  const saved=await get<YearbookState>(KEY);
  if(saved&&Array.isArray(saved.memories)){
   const normalized=normalizeState(saved);
   await saveState(normalized);
   return normalized;
  }
 }catch{/* IndexedDB may be unavailable or blocked */}

 try{
  const fallback=localStorage.getItem(FALLBACK_KEY);
  if(fallback)return normalizeState(JSON.parse(fallback));
 }catch{/* Ignore an inaccessible or corrupted fallback */}

 try{
  const old=localStorage.getItem('myyear-yearbook-v3');
  if(old){
   const migrated=normalizeState(JSON.parse(old));
   await saveState(migrated);
   try{localStorage.removeItem('myyear-yearbook-v3')}catch{/* Keep the migrated copy if cleanup is blocked */}
   return migrated;
  }
 }catch{/* Ignore an inaccessible or corrupted legacy cache */}

 const fresh={...initial(),memories:sampleMemories.map(m=>({...m})),sampleMode:true};
 await saveState(fresh);
 return fresh;
}

export async function saveState(state:YearbookState){
 const normalized=normalizeState(state);
 try{
  await set(KEY,normalized);
  try{localStorage.removeItem(FALLBACK_KEY)}catch{/* IndexedDB is already the primary copy */}
 }catch{
  try{
   localStorage.setItem(FALLBACK_KEY,JSON.stringify(normalized));
  }catch{
   throw new Error('Browser storage is unavailable or full. Export your data if possible, then free space and try again.');
  }
 }
}

export async function sampleState(){
 const s={...initial(),memories:sampleMemories.map(m=>({...m})),sampleMode:true};
 await saveState(s);
 return s;
}

export async function emptyState(){
 const s={...initial(),onboardingDismissed:true};
 await saveState(s);
 return s;
}

function validDate(value:unknown):value is string{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const date=new Date(value+'T00:00:00.000Z');
 return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===value;
}

export function parseBackup(raw:string):YearbookState{
 if(raw.length>12*1024*1024)throw Error('This backup is too large to import.');
 let parsed:unknown;
 try{parsed=JSON.parse(raw)}catch{throw Error('This file is not valid JSON. Choose a MyYear backup file.')}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('This file is not a valid MyYear backup.');
 const backup=parsed as Record<string,unknown>;
 if(!Array.isArray(backup.memories))throw Error('This file is not a valid MyYear backup.');
 const ids=new Set<string>();
 const memories:Memory[]=backup.memories.map((memory:unknown)=>{
  if(!memory||typeof memory!=='object'||Array.isArray(memory))throw Error('Backup contains an invalid memory.');
  const item=memory as Record<string,unknown>;
  if(typeof item.id!=='string'||!item.id.trim()||item.id.length>120||ids.has(item.id))throw Error('Backup contains a missing or duplicate memory ID.');
  if(typeof item.title!=='string'||!item.title.trim()||item.title.length>120)throw Error('Every memory must have a title.');
  if(!validDate(item.date))throw Error('A memory contains an invalid date. Use YYYY-MM-DD dates.');
  if(typeof item.category!=='string'||!categories.includes(item.category as Memory['category']))throw Error('A memory contains an unsupported category.');
  if(typeof item.note!=='string'||item.note.length>5000)throw Error('A memory note must be text.');
  for(const field of ['image','mood','song']){
   if(item[field]!==undefined&&typeof item[field]!=='string')throw Error('A memory contains an invalid '+field+' value.');
  }
  if(typeof item.image==='string'&&(item.image.length>10*1024*1024||!(item.image.startsWith('data:image/')||item.image.startsWith('https://')||item.image.startsWith('http://'))))throw Error('A memory contains an unsupported image source.');
  if(typeof item.mood==='string'&&item.mood.length>60)throw Error('A memory mood is too long.');
  if(typeof item.song==='string'&&item.song.length>120)throw Error('A memory song title is too long.');
  ids.add(item.id);
  return{
   id:item.id,
   title:item.title.trim(),
   date:item.date,
   category:item.category as Memory['category'],
   note:item.note,
   ...(typeof item.image==='string'?{image:item.image}:{}),
   ...(typeof item.mood==='string'?{mood:item.mood}:{}),
   ...(typeof item.song==='string'?{song:item.song}:{})
  };
 });
 const yearTitle=typeof backup.yearTitle==='string'&&backup.yearTitle.trim()?backup.yearTitle.trim():'2026';
 if(yearTitle.length>80)throw Error('The yearbook title is too long.');
 const theme=backup.theme==='light'?'light':'dark';
 return{
  ...initial(),
  yearTitle,
  memories,
  theme,
  onboardingDismissed:backup.onboardingDismissed===true,
  sampleMode:backup.sampleMode===true,
  ...(typeof backup.lastBackup==='string'&&!Number.isNaN(Date.parse(backup.lastBackup))?{lastBackup:backup.lastBackup}:{})
 };
}

export function downloadBackup(s:YearbookState){
 const b=new Blob([JSON.stringify({...s,formatVersion:2,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});
 const u=URL.createObjectURL(b);
 const a=document.createElement('a');
 a.href=u;
 a.download='myyear-backup.json';
 a.click();
 window.setTimeout(()=>URL.revokeObjectURL(u),1000);
}
