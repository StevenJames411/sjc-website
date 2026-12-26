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
from plate import plate
plate(f'tmp/{n}/logo.png')  # 12-26: white and copper on a solid dark strip with a copper bar; plain copper letters washed into the ceiling lights
def render(out,base,cw,cx,cy,extra,crf):
    ins=['-i',raw];fl=[f'[0:v]{base}[v0]'];last='v0'
    for i,(g,s,e) in enumerate(cards):
        ins+=['-loop','1','-framerate','25','-t',f'{e-s+.1:.2f}','-i',g];L=e-s
        fl.append(f'[{i+1}:v]scale={cw}:-2,format=rgba,fade=in:st=0:d=0.25:alpha=1,fade=out:st={L-.2:.2f}:d=0.2:alpha=1,setpts=PTS+{s:.3f}/TB[c{i}]')
        fl.append(f"[{last}][c{i}]overlay=x={cx}:y='{cy}+26*max(0,1-(t-{s:.3f})/0.25)':eof_action=pass:enable='between(t,{s:.3f},{e:.3f})'[w{i}]");last=f'w{i}'
    k=len(cards)+1
    for j,(png,x,y,s,e) in enumerate(extra):
        ins+=['-i',png];fl.append(f"[{last}][{k+j}:v]overlay={x}:{y}:enable='between(t,{s:.3f},{e:.3f})'[e{j}]");last=f'e{j}'
    r=subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(fl)+f';[{last}]format=yuv420p[v]','-map','[v]','-map','0:a','-af','apad','-t',f'{dur:.2f}','-threads','4','-c:v','libx264','-preset','fast','-crf',crf,'-maxrate','2000k','-bufsize','4000k','-c:a','aac','-b:a','128k','-movflags','+faststart',out],capture_output=True,text=True)
    if r.returncode or r.stderr: print(r.stderr[-800:])

HOLD=2.0;end=dur+HOLD;s0=T[-6][0]-.15   # "Got a question? Tap and ask me."
k=[i for i in range(len(script)) if q(script[i])=='Got' and q(script[i+1])=='a' and q(script[i+2])=='question'][-1];s0=T[k][0]-.15
im=Image.new('RGBA',(1240,190),(11,9,6,235));d=ImageDraw.Draw(im);d.rectangle([0,0,11,190],fill=(222,134,52,255))
A=ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',44,index=8);B=ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',60,index=8)
d.text((625,52),'Talk to me here',font=A,fill=(255,255,255),anchor='mm');d.text((625,126),'stevenjamesconsulting.com/contact',font=B,fill=(246,188,118),anchor='mm');im.save(f'tmp/{n}/addr.png')
wide=[(f'tmp/{n}/logo.png',44,36,0,end)]
for j,(t,a1,e) in enumerate(chunk(6,30)):
    g=f'tmp/{n}/w{j}.png';caption_png(t,1500,64,g);wide.append((g,'(W-w)/2',890,a1,e))
wide.append((f'tmp/{n}/addr.png','(W-w)/2',650,s0,end+1))
dur=end
os.makedirs('skool',exist_ok=True)
render(f'skool/{n}.mp4',f'tpad=stop_mode=clone:stop_duration={HOLD+.5}',660,1222,92,wide,'22')
print(n,os.path.getsize(f'skool/{n}.mp4')//1000,'KB','address from',round(s0,1),'to',round(end,1))
