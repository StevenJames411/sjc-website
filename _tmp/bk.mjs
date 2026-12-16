const pg=(await import("pg")).default; import fs from 'fs';
const url=fs.readFileSync('.env.development.local','utf8').match(/^DATABASE_URL="([^"]+)"/m)[1];
const c=new pg.Client({connectionString:url}); await c.connect();
const S=process.argv[2];
for(const base of ['apply','about','nav','revenue-share','for-coaches-authors-and-influencers','how-we-train-ai-employees']) for(const suf of ['','-pub']){
 const key='site-sjc-website-puck-'+base+suf; const r=await c.query('select value from state where key=$1',[key]);
 if(r.rows[0]) fs.writeFileSync(`${S}/backup-${key}-2026-12-16-book.json`,JSON.stringify(r.rows[0].value)); else console.log('missing',key);
}
await c.end();
