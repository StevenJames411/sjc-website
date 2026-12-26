from api import *
import json,re,sys,os,copy
go='--go' in sys.argv
B=os.path.expanduser('~/SJC/AI-Employee-Dashboard/projects/sjc-website/_drafts/backup-2026-12-26-before-stage-order')
os.makedirs(B,exist_ok=True)
def clean(x):
    x=copy.deepcopy(x);x.pop('_pub',None);return x
def load(p):
    d,q=clean(draft(p)),clean(pub(p));assert d==q,p+' draft differs from live'
    f=f'{B}/{p}.json'
    if not os.path.exists(f):json.dump(d,open(f,'w'))
    return d
d=load('done-for-you');sec={c['props']['id']:c['props'] for c in d['content']}
p=sec['dfy-fifteen-stages'];h=p['html'];T={t['key']:t for t in p['text']}
ORDER=[1,2,4,6,7,3,13,10,5,11,8,9,12,14,15]   # old numbers in new order
PARTS=[(1,7,'The Foundation','This goes in first. Nothing else on this page works without it.'),
 (8,10,'The Customers You Already Have','They already know you, so we go to them before we go looking for strangers.'),
 (11,13,'New Customers','Now they come in, and the business is ready to answer them and book them.'),
 (14,15,'Keep It Running','So it keeps working on the days you are not in the building.')]
pills=re.findall(r'<a href="#stage-\d+".*?</a>',h);assert len(pills)==15
s0=h.index('<div class="dfy-stage" id="stage-1"');s1=h.index('</div><p class="lede" style="margin-top:34px')
cards=re.split(r'(?=<div class="dfy-stage")',h[s0:s1])[1:];assert len(cards)==15
def T_(k,label,v):T[k]={'key':k,'label':label,'value':v}
np='';nc='';order=['t90','t91','t96','t92','t93','t95']
T_('t96','Why the order matters','This only works built in this order. Turn the ads on before the foundation is in, and nobody is there to answer the new customers.')
for gi,(a,b,name,why) in enumerate(PARTS):
    k1,k2=f't5{gi}1',f't5{gi}2';T_(k1,'Part name: '+name,name);T_(k2,'Part line: '+name,why)
    np+=f'<div style="margin-top:{22 if gi==0 else 14}px"><p style="margin:0 0 10px;font-weight:800;color:#F6C48A;font-size:20px;line-height:1.3">{{{{t:{k1}}}}}</p>'
    nc+=f'<div class="dfy-part" style="margin-top:{40 if gi==0 else 64}px;padding-left:18px;border-left:5px solid #DA9450"><h3 style="margin:0;color:#fff;font-weight:800;font-size:clamp(28px,4vw,42px);line-height:1.15">{{{{t:{k1}}}}}</h3><p class="lede" style="margin-top:8px">{{{{t:{k2}}}}}</p></div>'
    order+=[k1,k2]
    for n in range(a,b+1):
        o=ORDER[n-1]
        np+=pills[o-1].replace(f'#stage-{o}"',f'#stage-{n}"')
        c=cards[o-1].replace(f'id="stage-{o}"',f'id="stage-{n}"').replace(f'data-sjc-box-i="{o-1}"',f'data-sjc-box-i="{n-1}"')
        nc+=c
        ks=re.findall(r'\{\{t:(t\d+)\}\}',c);T[ks[0]]['value']=str(n);T[ks[0]]['label']=f'Stage number {n}';order+=ks
    np+='</div>'
i0=h.index(pills[0]);i1=h.index(pills[-1])+len(pills[-1])
new=h[:i0]+np+h[i1:s0]+nc+h[s1:]
new=new.replace('{{t:t91}}</h2>','{{t:t91}}</h2><p class="lede" style="margin-top:20px;font-weight:800;color:#F6C48A;font-size:clamp(20px,2.6vw,26px)">{{t:t96}}</p>',1)
p['html']=new
rest=[k for k in T if k not in order];p['text']=[T[k] for k in dict.fromkeys(order+rest)]
def sub(props,a,b,n=1):
    c=0
    for t in props['text']:
        if a in t['value']:
            c+=1;t['value']=t['value'].replace(a,b);t['label']=t['label'].replace(a,b)
    assert c==n,(a,c)
sub(p,'stage eleven, CRM Mastery','stage ten, CRM Mastery')
sub(sec['lf-done-for-you-what-it-is'],'In between are the phone number, the social channels, your brand done once and done right, reaching every past customer, your AI employees, the website, the team on camera and','In between are the phone number, your brand done once and done right, your AI employees, the website, the social channels, the dashboard, reaching every past customer, the team on camera and')
r=sec['lf-done-for-you-revenue-engine']
for a,b in[('Paid Ads = Booked Appointments is stage twelve','Paid Ads = Booked Appointments is stage thirteen'),('Content Engine is stage nine','Content Engine is stage twelve'),('Smart Websites is stage seven','Smart Websites is stage five'),('across stages two and six','across stages two and four'),('Five Star Reviews is stage ten','Five Star Reviews is stage eight'),('CRM Mastery is stage eleven','CRM Mastery is stage ten')]:sub(r,a,b)
c=load('crm-mastery');n=json.dumps(c).count('stage eleven');print('crm mentions',n)
c=json.loads(json.dumps(c).replace('stage eleven','stage ten'))
for m in re.findall(r'\{\{t:(t\d+)\}\}',new):assert m in T,m
for n in range(1,16):assert new.count(f'id="stage-{n}"')==1 and new.count(f'"#stage-{n}"')==1
print([T[re.findall(r"\{\{t:(t\d+)\}\}",x)[1]]['value'] for x in re.split(r'(?=<div class="dfy-stage")',new)[1:]])
if go:
    for k,v in(('done-for-you',d),('crm-mastery',c)):print(k,st.call('PUT','/api/puck',{'page':k,'site':'sjc-website','data':v}))
