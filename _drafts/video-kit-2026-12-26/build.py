"""raw HeyGen clip + cards.py -> wide (caption track) and tall (captions burned). python3 build.py 0-home"""
import sys,os,json,re,subprocess,difflib
sys.path.insert(0,os.path.expanduser('~/SJC-Active-Work/realtor-content-engine/engine'))
from sjc_clips import caption_png
from PIL import Image,ImageDraw,ImageFont
from cards import C
n=sys.argv[1];raw=f'raw/{n}.mp4';os.makedirs('out',exist_ok=True);os.makedirs(f'tmp/{n}',exist_ok=True)
txt=open(os.path.expanduser('~/Desktop/SJC WORK/VIDEO SCRIPTS - home page and six systems, new customers first (2026-12-26).txt')).read()
script=re.split(r'\nCLIP \d\..*\n',txt)[int(n[0])+1].strip().split()
if not os.path.exists(f'raw/{n}.json'):
    subprocess.run(['whisper',raw,'--model','small.en','--word_timestamps','True','--output_format','json','--output_dir','raw','--fp16','False'],capture_output=True)
W=[w for s in json.load(open(f'raw/{n}.json'))['segments'] for w in s['words']]
z=lambda s:re.sub(r'\W','',s.lower())
a=[z(x) for x in script];b=[z(w['word']) for w in W];T=[None]*len(a)
for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
    if t=='equal':
        for k in range(i2-i1): T[i1+k]=(W[j1+k]['start'],W[j1+k]['end'])
    else:
        print('HEARD',script[i1:i2],'AS',[w['word'] for w in W[j1:j2]])
        s=W[j1]['start'] if j1<len(W) else W[-1]['end'];e=W[j2-1]['end'] if j2>j1 else s+.3
        for k in range(i1,i2): T[k]=(s+(e-s)*(k-i1)/(i2-i1),s+(e-s)*(k-i1+1)/(i2-i1))
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',raw],capture_output=True,text=True).stdout)
def chunk(maxw,maxc):
    out=[];cur=[]
    for i,w in enumerate(script):
        cur.append(i)
        if w[-1] in '.?!' or len(cur)>=maxw or (w[-1]==',' and len(cur)>=maxw//2) or len(' '.join(script[k] for k in cur))>=maxc: out.append(cur);cur=[]
    m=[]
    for c in out:
        if len(c)==1 and m and script[m[-1][-1]][-1] not in '.?!': m[-1]+=c
        else: m.append(c)
    return [(' '.join(script[k] for k in c),T[c[0]][0],(T[m[i+1][0]][0] if i+1<len(m) else min(dur,T[c[-1]][1]+.5))) for i,c in enumerate(m)]
f=lambda t:f'{int(t//60):02d}:{t%60:06.3f}'
open(f'out/{n}.vtt','w').write('WEBVTT\n\n'+''.join(f'{f(s)} --> {f(e)}\n{t}\n\n' for t,s,e in chunk(8,38)))
# card times
q=lambda s:re.sub(r"[^\w']",'',s)
def at(word,frm):
    for i in range(frm,len(script)):
        if q(script[i])==q(word): return i
    raise SystemExit(f'{n}: no "{word}" after {frm}')
cards=[];p=0
for i,(s,_,e) in enumerate(C[n]):
    a0=at(s,p);b0=at(e,a0+1);p=a0
    cards.append([f'cards/{n}-{i}.png',T[a0][0]-.1,T[b0][0]-.12])
for i in range(len(cards)-1):
    if cards[i+1][1]-cards[i][2]<.6: cards[i][2]=cards[i+1][1]+.05
print(n,round(dur,1),[(round(s,1),round(e,1)) for _,s,e in cards])
lg=Image.new('RGBA',(640,60),(0,0,0,0));d=ImageDraw.Draw(lg);F=ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',33,index=8)
d.text((3,7),'STEVEN JAMES CONSULTING',font=F,fill=(0,0,0,170));d.text((0,4),'STEVEN JAMES CONSULTING',font=F,fill=(240,176,112));lg.save(f'tmp/{n}/logo.png')
def render(out,base,cw,cx,cy,extra,crf):
    ins=['-i',raw];fl=[f'[0:v]{base}[v0]'];last='v0'
    for i,(g,s,e) in enumerate(cards):
        ins+=['-loop','1','-framerate','25','-t',f'{e-s+.1:.2f}','-i',g];L=e-s
        fl.append(f'[{i+1}:v]scale={cw}:-2,format=rgba,fade=in:st=0:d=0.25:alpha=1,fade=out:st={L-.2:.2f}:d=0.2:alpha=1,setpts=PTS+{s:.3f}/TB[c{i}]')
        fl.append(f"[{last}][c{i}]overlay=x={cx}:y='{cy}+26*max(0,1-(t-{s:.3f})/0.25)':eof_action=pass:enable='between(t,{s:.3f},{e:.3f})'[w{i}]");last=f'w{i}'
    k=len(cards)+1
    for j,(png,x,y,s,e) in enumerate(extra):
        ins+=['-i',png];fl.append(f"[{last}][{k+j}:v]overlay={x}:{y}:enable='between(t,{s:.3f},{e:.3f})'[e{j}]");last=f'e{j}'
    r=subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(fl)+f';[{last}]format=yuv420p[v]','-map','[v]','-map','0:a','-t',f'{dur:.2f}','-threads','4','-c:v','libx264','-preset','fast','-crf',crf,'-maxrate','2600k','-bufsize','5200k','-c:a','aac','-b:a','128k','-movflags','+faststart',out],capture_output=True,text=True)
    if r.returncode or r.stderr: print(r.stderr[-800:])
wide=[(f'tmp/{n}/logo.png',52,44,0,dur)]
if n=='0-home':  # the home hero has its own player with no caption track, so its words are burned in
    for j,(t,s,e) in enumerate(chunk(6,30)):
        g=f'tmp/{n}/w{j}.png';caption_png(t,1500,64,g);wide.append((g,'(W-w)/2',890,s,e))
render(f'out/{n}-wide.mp4','null',660,1222,92,wide,'21')
caps=[]
for j,(t,s,e) in enumerate(chunk(4,22)):
    g=f'tmp/{n}/c{j}.png';caption_png(t,1000,72,g);caps.append((g,'(W-w)/2',1395,s,e))
render(f'out/{n}-tall.mp4','crop=608:1080:656:0,scale=1080:1920',930,75,858,caps,'22')
print(n,[os.path.getsize(f'out/{n}-{k}.mp4')//1000 for k in('wide','tall')],'KB')
