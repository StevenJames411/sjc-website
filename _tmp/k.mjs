const pg=(await import("pg")).default; import fs from 'fs';
const url=fs.readFileSync('.env.development.local','utf8').match(/^DATABASE_URL="([^"]+)"/m)[1];
const c=new pg.Client({connectionString:url}); await c.connect();
const r=await c.query("select key,length(value::text) n from state where key ~ 'footer|chrome|cta' and key like 'site-sjc%'");console.log(r.rows);
const p=await c.query("select value from state where key='site-sjc-website-puck-the-first-90-days-playbook-pub'");console.log(JSON.stringify(p.rows[0].value).slice(0,1500));
const g=await c.query("select value from state where key='site-sjc-website-pages'");console.log(JSON.stringify(g.rows[0].value));
await c.end();
