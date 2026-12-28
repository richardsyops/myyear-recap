import{get,set}from'idb-keyval';
import{categories,type Memory,type YearbookState}from'../types';
import{sampleMemories}from'../data/sample';
const KEY='myyear-yearbook-v4';

export const initial=():YearbookState=>({yearTitle:'2026',memories:[],theme:'dark',onboardingDismissed:false,sampleMode:false});

export async function loadState(){
 const saved=await get<YearbookState>(KEY);
 if(saved&&Array.isArray(saved.memories))return{...initial(),...saved};
 try{
  const old=localStorage.getItem('myyear-yearbook-v3');
  if(old){
   const parsed=JSON.parse(old);
   const migrated={...initial(),...parsed,memories:Array.isArray(parsed.memories)?parsed.memories:[]};
   await set(KEY,migrated);
   localStorage.removeItem('myyear-yearbook-v3');
   return migrated;
  }
 }catch{/* corrupted legacy cache */}
 const fresh={...initial(),memories:sampleMemories.map(m=>({...m})),sampleMode:true};
 await set(KEY,fresh);
 return fresh;
}

export const saveState=(s:YearbookState)=>set(KEY,s);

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
 if(typeof value!=='string'||!/^\\d{4}-\\d{2}-\\d{2}$/.test(value))return false;
 const date=new Date(value+'T00:00:00.000Z');
 return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===value;
}

export function parseBackup(raw:string):YearbookState{
 let parsed:unknown;
 try{parsed=JSON.parse(raw)}catch{throw Error('This file is not valid JSON. Choose a MyYear backup file.')}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('This file is not a valid MyYear backup.');
 const backup=parsed as Record<string,unknown>;
 if(!Array.isArray(backup.memories))throw Error('This file is not a valid MyYear backup.');
 const ids=new Set<string>();
 const memories:Memory[]=backup.memories.map((memory:unknown)=>{
  if(!memory||typeof memory!=='object'||Array.isArray(memory))throw Error('Backup contains an invalid memory.');
  const item=memory as Record<string,unknown>;
  if(typeof item.id!=='string'||!item.id.trim()||ids.has(item.id))throw Error('Backup contains a missing or duplicate memory ID.');
  if(typeof item.title!=='string'||!item.title.trim())throw Error('Every memory must have a title.');
  if(!validDate(item.date))throw Error('A memory contains an invalid date. Use YYYY-MM-DD dates.');
  if(typeof item.category!=='string'||!categories.includes(item.category as Memory['category']))throw Error('A memory contains an unsupported category.');
  if(typeof item.note!=='string')throw Error('A memory note must be text.');
  for(const field of ['image','mood','song']){
   if(item[field]!==undefined&&typeof item[field]!=='string')throw Error('A memory contains an invalid '+field+' value.');
  }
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
 URL.revokeObjectURL(u);
}
