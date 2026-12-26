import sys,json,copy;sys.path.insert(0,'/tmp/claude-501/s/761538103771/scratchpad/sjc')
from api import *
SC='/tmp/claude-501/s/761538103771/scratchpad/sjc/'
src=json.load(open(SC+'home.pub.json')); doc=copy.deepcopy(src); doc.pop('_pub',None)
B={b['props']['id']:b for b in src['content']}
BL='https://ddhmhtqvn5lepkpr.public.blob.vercel-storage.com/sites/sjc-website/video/'
def T(b,**kv):
    t=b['props']['text']; have={e['key'] for e in t}
    for k,v in kv.items():
        if k in have: next(e for e in t if e['key']==k)['value']=v
        else: t.append({'key':k,'label':v[:40],'value':v})
def rep(b,a,c):
    h=b['props']['html']; assert h.count(a)==1,(b['props']['id'],h.count(a),a[:60]); b['props']['html']=h.replace(a,c)
def new(base,id,html,text,links,band=None):
    b=copy.deepcopy(B[base]);p=b['props'];p.update(id=id,html=html,links=[{'key':k,'href':h,'label':l} for k,h,l in links],text=[{'key':k,'label':v[:40],'value':v} for k,v in text.items()])
    if band: p['band']=band
    return b
BTN='class="sjc-cta block w-full bg-[var(--primary-color)] text-white px-6 py-3 rounded-lg font-bold font-[var(--font-family-body)] shadow-xl text-center text-base border-2 border-[var(--primary-color)]"'
def cards_css(i,n): return f'''<style>
  #{i} .w3-grid{{display:grid;grid-template-columns:1fr;gap:24px;margin:0 auto}}
  #{i} .w3-card{{border:1.5px solid #DE8634;border-radius:1.25rem;padding:28px;background:rgba(222,134,52,.06);display:flex;flex-direction:column}}
  #{i} .w3-card h3{{color:#F6BC76;font-size:1.45rem;line-height:1.2;margin:0 0 12px;font-weight:700}}
  #{i} .w3-card p{{color:#fff;line-height:1.6;margin:0 0 22px;font-size:1.125rem}}
  #{i} .w3-card a{{margin-top:auto}}
  @media (min-width:1000px){{#{i} .w3-grid{{grid-template-columns:repeat({n},1fr)}}}}
  </style>'''
HEAD='''<div class="label" style="margin-bottom:14px">{{t:t1}}</div>
    <h2 class="text-3xl lg:text-4xl font-bold font-[var(--font-family-heading)] leading-tight" style="color:#fff;margin:0 0 16px">{{t:t2}}</h2>'''
P='<p class="font-[var(--font-family-body)] text-lg lg:text-xl" style="color:#fff;line-height:1.6;margin:0 0 28px">{{t:%s}}</p>'

# 1 hero
hero=copy.deepcopy(B['design-vsl-hero'])
rep(hero,BL+'2026-12-16-hero-wide-titlecard4-poster.jpg',BL+'2026-12-26-hero-new-customers-poster-b.jpg')
rep(hero,'margin:0 0 36px">{{t:t1}}</h1>','margin:0 0 36px">{{t:t1}}</h1>\n    <p data-sjc-hero-sub class="font-bold font-[var(--font-family-heading)]" style="color:#E8AA68;text-align:center;font-size:1.35rem;line-height:1.35;margin:0 0 36px">{{t:t4}}</p>')
rep(hero,'#svslhero h1{margin-bottom:48px!important}','#svslhero h1{margin-bottom:14px!important}')
rep(hero,'@media(max-width:767px){','#svslhero h1{margin-bottom:12px!important}@media(max-width:767px){#svslhero [data-sjc-hero-sub]{font-size:1.1rem!important;margin-bottom:24px!important}')
rep(hero,'''<p class="font-[var(--font-family-body)] text-lg" style="color:#fff;line-height:1.55;margin:0">{{t:t21}}</p>''','\n        '.join('<p class="font-[var(--font-family-body)] text-xl" style="color:#fff;line-height:1.5;margin:0">{{t:%s}}</p>'%k for k in('t21','t24','t25')))
T(hero,t1='Grow Your Business With More Customers',t4='We find them, answer them and book them.',
  t21='New customers find you on Google, Facebook and TikTok.',t24='Day or night, they get an answer in seconds.',
  t25="They're on your calendar before they try the next company.",t23='My team builds it and runs it. Your team does the work.')

# 2 two roads
def road(h,rows,w,t): return f'''<div class="w3-card" data-sjc-ownbg><h3 class="font-[var(--font-family-heading)]">{{{{t:{h}}}}}</h3>'''+"".join(f'''<p class="font-[var(--font-family-body)]"><strong style="display:block;color:#F6BC76">{{{{t:{a}}}}}</strong>{{{{t:{c}}}}}</p>''' for a,c in rows)+f'''<a href="{{{{h:{w}}}}}" {BTN} data-sjc-link="{w}">{{{{t:{t}}}}}</a></div>'''
roads=new('home-two-services','home-two-roads',f'''<section class="code-section py-16 lg:py-20" id="sroads">
  {cards_css('sroads',2)}
  <style>#sroads .w3-card p{{margin-bottom:14px}}#sroads .w3-card a{{margin-top:auto}}</style>
  <div class="container mx-auto px-4">
    {HEAD}
    {P%'t3'}
    <div class="w3-grid">
      {road('t21',[('t22','t23'),('t24','t25'),('t26','t27')],'w1','t28')}
      {road('t31',[('t32','t33'),('t34','t35'),('t36','t37')],'w2','t38')}
    </div>
  </div>
</section>''',dict(t1='Where New Customers Come From',t2='New customers come in two ways. We do both.',
 t3='You pick the road. Here is what to expect from each one.',
 t21='Paid Ads',t22='How fast:',t23='The fastest way to get new customers. Your ad goes in front of the people who need what you sell this week.',
 t24='What it costs:',t25='You pay for every one, and when you stop paying, they stop coming.',
 t26='What it takes from you:',t27='A budget. My team makes the ads and runs them.',t28='See How Ads Fill The Calendar',
 t31='Organic',t32='How fast:',t33='Slower. It builds month after month, and it can bring in as many new customers as ads do.',
 t34='What it costs:',t35='More work instead of more ad money. What you post keeps working after it goes up.',
 t36='What it takes from you:',t37='You and your team have to show up on camera. My team and the AI employees do the rest.',t38='See How They Find You'),
 [('w1','/booked-appointments','See How Ads Fill The Calendar'),('w2','/automated-organic-content-engine','See How They Find You')])

# 3 speed to lead
STEPS=[('t11','t12'),('t13','t14'),('t15','t16')]
speed=new('home-big-picture','home-speed-to-lead',f'''<section class="code-section pt-15 pb-5 lg:pt-20 lg:pb-7" id="sspeed">
  {cards_css('sspeed',3)}
  <style>#sspeed .w3-card p{{margin-bottom:0}}</style>
  <div class="container mx-auto px-4">
    {HEAD}
    {P%'t3'}
    <div class="w3-grid">
      '''+'\n      '.join('<div class="w3-card" data-sjc-ownbg><h3 class="font-[var(--font-family-heading)]">{{t:%s}}</h3><p class="font-[var(--font-family-body)]">{{t:%s}}</p></div>'%s for s in STEPS)+f'''
    </div>
    <p data-lf-pull style="font-size:1.75rem;line-height:1.3;font-weight:700;color:#E8AA68;border-left:3px solid #DA9450;padding:6px 0 6px 22px;margin:36px 0">{{{{t:t70}}}}</p>
    <div style="max-width:360px"><a href="{{{{h:h1}}}}" {BTN} data-sjc-link="h1">{{{{t:t80}}}}</a></div>
  </div>
</section>''',dict(t1='Speed To Lead',t2='All roads lead to your business. Somebody has to answer.',
 t3="This is where most businesses lose the customer. The phone rings during a job. The form comes in at 9:42 on a Saturday night. By the time somebody calls back, that customer has booked with the next company on the list. It does not matter whether they came from a free video or an ad you paid for. They are gone.",
 t11='Answered In Seconds',t12='Every call, text and form gets an answer in seconds, day or night, from an AI employee who knows your business.',
 t13='Booked On Your Calendar',t14='It answers the question, offers two open times and puts the appointment on the calendar while the customer is still holding the phone.',
 t15='Followed Up Until They Decide',t16='The ones who say "let me think about it" hear from you again, politely, until they book or tell you no.',
 t70='The first business to answer gets the customer. My team makes sure that is you.',t80='See How Speed To Lead Works'),
 [('h1','/speed-to-lead','See How Speed To Lead Works')])

# 4 customer hub
hub=new('home-two-services','home-customer-hub',f'''<section class="code-section py-16 lg:py-20" id="shub">
  <style>
  #shub .hub{{display:grid;grid-template-columns:1fr;gap:36px;align-items:center}}
  #shub .hub ul{{list-style:none;margin:0 0 28px;padding:0;display:grid;gap:14px}}
  #shub .hub li{{color:#fff;font-size:1.2rem;line-height:1.5;padding-left:22px;border-left:3px solid #DE8634}}
  #shub .hub img{{display:block;width:100%;max-width:330px;height:auto;margin:0 auto;border-radius:44px}}
  @media (min-width:1000px){{#shub .hub{{grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:64px}}}}
  </style>
  <div class="container mx-auto px-4">
    <div class="hub">
      <div>
    {HEAD}
    {P%'t3'}
    {P%'t4'}
        <ul class="font-[var(--font-family-body)]"><li>{{{{t:t11}}}}</li><li>{{{{t:t12}}}}</li><li>{{{{t:t13}}}}</li><li>{{{{t:t14}}}}</li></ul>
        <div style="max-width:360px"><a href="{{{{h:h1}}}}" {BTN} data-sjc-link="h1">{{{{t:t80}}}}</a></div>
      </div>
      <img src="{BL}2026-12-26-customer-hub-phone.jpg" width="780" height="1688" loading="lazy" alt="A customer hub on a phone, showing the next visit and a gift card offer">
    </div>
  </div>
</section>''',dict(t1='The Customer Hub',t2="Now let's talk about the customers you already have.",
 t3='The new customer came in, and your team did the work. In most businesses that is the end of it. They go home and forget your name.',
 t4='So we give your customers a page of their own, on their phone, with your name on it. It is called a customer hub, and almost nobody has one. They open it to check their next visit. While they are there, they see what else you do.',
 t11='They see their next visit, and move it themselves.',t12='They see the next service that goes with what they already bought.',t13='They buy a gift card, or ask somebody they love for one.',t14='They hear from you before they think of calling anybody else.',
 t80='See How We Sell To Them Again'),[('h1','/crm-mastery','See How We Sell To Them Again')])

# 5 six systems
six=copy.deepcopy(B['design-six'])
T(six,t1='The Whole Road',t2='Six systems. One job: more customers.',
 t3='Each one does its part, from the first time somebody sees your name to the tenth time they buy from you.',
 t5='Videos and posts on every platform, every day, each one sending people to your website.',t6='You get: New customers who find you on their own.',
 t23='A fast website with a page for everything you sell and booking right on the page.',t24='You get: One place to send new customers.',
 t8='Every call, text and form answered in seconds, day or night, and booked on your calendar.',t9='You get: The customers you used to lose.',
 t11='Your own customer hub, plus texts and emails that bring people back for the next thing.',t12='You get: More sales from customers you already have.',
 t14='Every customer asked for a review after every visit, every time.',t15='You get: The proof that makes a new customer pick you.',
 t17='Ads in front of people who need you this week, and everyone who calls gets an appointment.',t18='You get: New customers fast, and more when you want more.',
 t20='This is what connects the six. AI employees do the answering, the booking and the follow-up on top of the software you already run.',t21='You get: One team working day and night, without adding to the payroll.')

T(six,t2='Six systems. The order your customer goes through them.',t3='Two bring new customers in. Two turn them into appointments. Two make every customer worth more.')
O6=['/booked-appointments','/automated-organic-content-engine','/premium-smart-websites','/speed-to-lead','/automated-five-star-reviews','/crm-mastery']
import re
q=six['props'];hk={l['key']:l['href'] for l in q['links']}
cs=list(re.finditer(r'<div class="bg-\[#3b7fb8\].*?</a>\s*</div>',q['html'],re.S));assert len(cs)==6
by={hk[re.search(r'\{\{h:(h\d+)\}\}',m.group(0)).group(1)]:m.group(0) for m in cs};assert set(by)==set(O6)
hh=q['html']
for i in range(5,-1,-1):
    t,n6=re.subn(r'>[1-6]</span>',f'>{i+1}</span>',by[O6[i]]);assert n6==1
    hh=hh[:cs[i].start()]+t+hh[cs[i].end():]
q['html']=hh

# 6 who we work with
who=copy.deepcopy(B['home-who-we-work-with'])
T(who,t2='Three kinds of business. All three want more customers.',t3='We work with businesses that have a team ready to do the work.',
 t22='More booked jobs, whether you run one company or several. Every call answered, every job on the calendar, and past customers back every season.',
 t32='More booked consults for the owner with a front desk and providers, and clients who come back for the next treatment.',
 t42="More buyers and sellers on your agents' calendars, and past clients who call your team first when they move again.",
 t5='Run a different kind of business with a team behind it? The road is the same.')

see=copy.deepcopy(B['home-two-models'])
T(see,t2='Two businesses running it right now.',t90='Two completely different businesses, the same road. It is how any real business grows.')

# 8 who we are, shorter
us=copy.deepcopy(B['lf-my-team-and-i-are-a-modern-day-tal'])
T(us,t2='Forty years of finding the next customer.',
 t4='I opened my first business, a restaurant, in 1986. After that came mortgage, roofing, trucking and now technology. In every one of them I had to work out where the next customer was coming from.',
 t6='Steven James Consulting is a US company with a team behind the work. They build the websites, make the videos, run the ads and keep the AI employees tuned. I am personally on your account.',
 t7='Why it works now.',t8='The same sales and marketing advice has worked for a hundred years. Because of AI, a small business can now do all of it, every day, at a quarter of the price.')
rep(us,'{{t:t8}}\n      </p>','{{t:t8}}\n      </p>\n      <p data-lf-pull style="font-size:1.75rem;line-height:1.3;font-weight:700;color:#E8AA68;border-left:3px solid #DA9450;padding:6px 0 6px 22px;margin:36px 0">{{t:t70}}</p>')
T(us,t70="You will not be replaced by AI. You'll be replaced by a company using it.")

work=copy.deepcopy(B['home-two-services'])
T(work,t2='We build it. We run it. You get the customers.',
 t3='There are two fees: one to build it and one to keep it running every month. Both are measured against what you would pay a person to do the same work.',
 t22='My team builds the whole road: the website, the videos, the ads, the AI employees, the reviews and your customer hub. It all connects to the software you already run.',
 t32='My team keeps it running: training the AI employees, making the videos, running the ads and building one improvement at a time. It is measured against the office manager or marketing coordinator you would otherwise hire, $50,000.00 to $65,000.00 a year, and it is a fraction of that hire.')

call=copy.deepcopy(B['home-discovery-call'])
T(call,t2="Let's talk about your next hundred customers.",
 t3='It starts with a discovery call. We look at where your new customers come from today, where you are losing them and what to fix first, and you get your exact price right there. We work with a handful of businesses at a time, so every one gets my full team, and me personally on the account.')

rep(hero,'<div class="label" style="text-align:center;margin-bottom:14px">{{t:t3}}</div>','<div data-sjc-hero-label style="display:flex;justify-content:center;margin-bottom:14px"><div class="label" style="margin:0!important;text-align:center">{{t:t3}}</div></div>')
rep(hero,'#svslhero h1{margin-bottom:12px!important}','#svslhero h1{margin-bottom:12px!important}@media(max-width:639px){#svslhero h1{max-width:270px;margin-left:auto!important;margin-right:auto!important}#svslhero .label{font-size:11px!important;letter-spacing:.04em!important}}@media(min-width:360px) and (max-width:639px){#svslhero .label{white-space:nowrap}}@media(max-width:639px){#svslhero [data-sjc-hero-sub]{max-width:250px;margin-left:auto!important;margin-right:auto!important}}')
from found import foundation,TXT
doc['content']=[hero,roads,foundation(TXT['home']),speed,hub,six,who,see,us,work,call]
doc['root']['props'].update(title='Grow Your Business With More Customers | Steven James Consulting',
 description='New customers come in two ways: they find you, or your ads find them. My team builds and runs both, answers every one in seconds and books them on your calendar.')
T(hero,t23='My team builds it and runs it.',t26='Your team does the work.')
rep(hero,'{{t:t23}}','<span style="display:inline-block">{{t:t23}}</span> <span style="display:inline-block">{{t:t26}}</span>')
import re
for b in doc['content']:
    h=b['props']['html'];i=re.search(r'<section[^>]*id="([\w-]+)"',h).group(1);k=h.index('>',h.index('<section'))+1
    css=f'<style>#{i}#{i} :is(h1,h2,h3){{text-wrap:balance!important}}#{i}#{i} :is(p,li){{text-wrap:pretty!important}}'
    if i=='svslhero': css+='#svslhero#svslhero :is(p){text-wrap:balance!important}'
    if i in('sroads','shub','sdoors','sjcmodels','stwo'): css+=f'@media(max-width:1023px){{#{i}#{i}{{padding-top:56px!important;padding-bottom:56px!important}}}}'
    b['props']['html']=h[:k]+css+'</style>'+h[k:]
for b in doc['content']:
    p=b['props'];slots=set(re.findall(r'\{\{t:(\w+)\}\}',p['html']));keys={e['key'] for e in p['text']};assert slots<=keys,(p['id'],slots-keys)
    ls=set(re.findall(r'\{\{h:(\w+)\}\}',p['html']));assert ls<={l['key'] for l in p['links']},p['id']
words=' '.join(e['value'] for b in doc['content'] for e in b['props']['text']);print('words',len(words.split()))
for b in doc['content']:
    for c in re.findall(r'<style>(.*?)</style>',b['props']['html'],re.S): assert c.count('{')==c.count('}'),b['props']['id']
json.dump(doc,open(SC+'home.new.json','w'))
print(st.call('PUT','/api/puck',{'page':'home','site':'sjc-website','data':doc}))
