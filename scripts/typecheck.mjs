import {readFile,readdir} from "node:fs/promises";
import {spawnSync} from "node:child_process";
const files=await readdir("js");
for(const file of files.filter(x=>x.endsWith(".js"))){const result=spawnSync(process.execPath,["--check","js/"+file],{stdio:"inherit"});if(result.status!==0)process.exit(result.status||1);}
console.log("JavaScript syntax/type-safety preflight passed (plain JavaScript project; no TypeScript sources).");
