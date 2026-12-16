const fs=await import('fs'); const S=process.argv[2]; const [f,i]=[process.argv[3],+process.argv[4]];
const v=JSON.parse(fs.readFileSync(S+'/backup-site-sjc-website-puck-'+f+'-2026-12-16-book.json','utf8'));
const p=v.content[i].props; console.log(JSON.stringify({...p,html:undefined},null,1).slice(0,5000)); console.log(p.html);
