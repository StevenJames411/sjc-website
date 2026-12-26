import sys,json,copy,re;sys.path.insert(0,'/tmp/claude-501/s/761538103771/scratchpad/sjc')
from api import *
SRC=json.load(open('/tmp/claude-501/s/761538103771/scratchpad/sjc/home.new.json'))
BASE=[b for b in SRC['content'] if b['props']['id']=='home-speed-to-lead'][0]
def foundation(p1,h2='Without the foundation, none of this works.',pull='Foundation first. Then we bring the customers.'):
    b=copy.deepcopy(BASE);q=b['props'];i='sfound'
    t=dict(t1='The Foundation',t2=h2,t3=p1,
      t11='A Website That Books',t12='Every ad and every post needs somewhere to send people, and they need to book right there.',
      t13='Somebody Who Answers',t14='AI employees on every call, text and form, in seconds, day or night.',
      t15='One Customer List',t16='Every name kept in one place, so nobody who reached out gets forgotten.',
      t17='All Of It Connected',t18='The ads, the calls, the calendar and the reviews run as one, on the software you already use.',t70=pull)
    cards=''.join('<div class="w3-card" data-sjc-ownbg><h3 class="font-[var(--font-family-heading)]">{{t:%s}}</h3><p class="font-[var(--font-family-body)]">{{t:%s}}</p></div>'%c for c in (('t11','t12'),('t13','t14'),('t15','t16'),('t17','t18')))
    q['html']=f'''<section class="code-section py-16 lg:py-20" id="{i}"><style>
  #{i}#{i} :is(h2,h3){{text-wrap:balance!important}}#{i}#{i} p{{text-wrap:pretty!important}}
  #{i} .w3-grid{{display:grid;grid-template-columns:1fr;gap:20px}}
  #{i} .w3-card{{border:1.5px solid #DE8634;border-radius:1.25rem;padding:24px;background:rgba(222,134,52,.06)}}
  #{i} .w3-card h3{{color:#F6BC76;font-size:1.35rem;line-height:1.2;margin:0 0 10px;font-weight:700}}
  #{i} .w3-card p{{color:#fff;line-height:1.55;margin:0;font-size:1.1rem}}
  @media(min-width:640px){{#{i} .w3-grid{{grid-template-columns:1fr 1fr}}}}@media(min-width:1000px){{#{i} .w3-grid{{grid-template-columns:repeat(4,1fr)}}}}
  @media(max-width:1023px){{#{i}#{i}{{padding-top:56px!important;padding-bottom:56px!important}}}}</style>
  <div class="container mx-auto px-4">
    <div class="label" style="margin-bottom:14px">{{{{t:t1}}}}</div>
    <h2 class="text-3xl lg:text-4xl font-bold font-[var(--font-family-heading)] leading-tight" style="color:#fff;margin:0 0 16px">{{{{t:t2}}}}</h2>
    <p class="font-[var(--font-family-body)] text-lg lg:text-xl" style="color:#fff;line-height:1.6;margin:0 0 28px">{{{{t:t3}}}}</p>
    <div class="w3-grid">{cards}</div>
    <p data-lf-pull style="font-size:1.75rem;line-height:1.3;font-weight:700;color:#E8AA68;border-left:3px solid #DA9450;padding:6px 0 6px 22px;margin:36px 0 0">{{{{t:t70}}}}</p>
  </div></section>'''
    q.update(id='the-foundation',links=[],text=[{'key':k,'label':v[:40],'value':v} for k,v in t.items()])
    return b
TXT={
'home':"Turn on the ads, or start posting every day, and people will reach out. If your business can't answer them, book them and remember them, you did all of that for somebody else's calendar. So before we send anybody your way, my team puts the foundation in place.",
'booked-appointments':"You can't turn on paid ads if the business can't handle what they bring in. The phone rings, nobody answers, and you paid for a customer who booked with somebody else. So my team puts the foundation in place before you spend a dollar on ads.",
'automated-organic-content-engine':"You can post every day and get seen by everybody, and still lose the customer. People comment, message and call, and if the business can't handle it, all that work was for nothing. So my team puts the foundation in place before the first post goes out.",
'premium-smart-websites':"A website is one piece of the foundation. It can bring somebody all the way to the door, but if nobody answers and nobody follows up, they leave. That is why my team builds it together with everything that has to stand behind it.",
'speed-to-lead':"Ads and posts make people call. If nobody answers, everything you did to reach them was wasted. Answering is the heart of the foundation, and it needs the rest of it around it to turn a call into a customer.",
'automated-five-star-reviews':"You can't collect reviews from customers you never booked. The reviews come after everything else does its job: somebody finds you, somebody answers and your team does the work. My team puts all of that in place, so the reviews have something to stand on.",
'crm-mastery':"You can't bring customers back if nobody wrote down who they were. Most businesses have names in a phone, a drawer and an old program. The hub and the follow-up only work when everything under them is in place, so that is what my team builds first."}
ROADS=[b for b in SRC['content'] if b['props']['id']=='home-two-roads'][0]
def roads(**kv):
    b=copy.deepcopy(ROADS);b['props']['id']='two-roads'
    for k,v in kv.items():
        next(e for e in b['props']['text'] if e['key']==k)['value']=v
    return b
