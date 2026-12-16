const fs=await import('fs'); const S=process.argv[2]; const f=process.argv[3];
const v=JSON.parse(fs.readFileSync(S+'/backup-site-sjc-website-puck-'+f+'-2026-12-16-book.json','utf8'));
(v.content||[]).forEach((b,i)=>{const p=b.props; console.log(i,b.type,p.id,(p.html||'').length, (p.text||[]).slice(0,2).map(t=>t.value.slice(0,50)).join(' / '))});
