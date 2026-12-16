const pg=(await import("pg")).default; import fs from 'fs';
const env=fs.readFileSync('.env.development.local','utf8'); const url=env.match(/^DATABASE_URL="([^"]+)"/m)[1];
const c=new pg.Client({connectionString:url}); await c.connect();
const r=await c.query("select key,value from state where key like 'site-sjc-website%'");
const re=/attention.to.dollars|\$97|\$27|study guide|go\/playbook|first-90-days|\/book\b|\/attention|home service edition|both books|do it yourself|the book|playbook|checkout/i;
for(const row of r.rows){const s=JSON.stringify(row.value); const m=s.match(new RegExp(re,'gi')); if(m) console.log(row.key, s.length, [...new Set(m.map(x=>x.toLowerCase()))].join(' | '));}
console.log(r.rows.length,'keys'); await c.end();
