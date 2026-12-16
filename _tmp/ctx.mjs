const pg=(await import("pg")).default; import fs from 'fs';
const env=fs.readFileSync('.env.development.local','utf8'); const url=env.match(/^DATABASE_URL="([^"]+)"/m)[1];
const c=new pg.Client({connectionString:url}); await c.connect();
const skip=/book-thank|get-the|waiting|waitlist|attention-to-dollars|first-90|-v2$/;
const re=/attention to dollars|\$97|\$27|study guide|go\/playbook|first-90-days|\/book\b|\/attention|home service edition|both books|do it yourself|the book\b|playbook|checkout|\/get-the/gi;
const r=await c.query("select key,value from state where key like 'site-sjc-website%' order by key");
for(const row of r.rows){ if(skip.test(row.key)||(!row.key.endsWith('-pub')&&!/pages|nav$/.test(row.key)&&!row.key.endsWith('-pub')&&false))continue;
 if(!row.key.endsWith('-pub') && !/pages$/.test(row.key)) continue;
 const s=JSON.stringify(row.value); let m; const seen=new Set(); re.lastIndex=0; const out=[];
 while((m=re.exec(s))){const sn=s.slice(Math.max(0,m.index-90),m.index+110).replace(/\\n|\s+/g,' '); out.push(sn);}
 if(out.length){console.log('=== '+row.key+' ('+out.length+')'); out.slice(0,14).forEach(x=>console.log('  ..'+x));}
}
await c.end();
