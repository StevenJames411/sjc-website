import sys,json,copy,re;sys.path.insert(0,'/tmp/claude-501/s/761538103771/scratchpad/sjc')
from api import *
D='/Users/stevenbarchetti/SJC/AI-Employee-Dashboard/projects/sjc-website/_drafts/backup-2026-12-26-before-new-customers/'
docs={}
def doc(p):
    if p not in docs: docs[p]=json.load(open(D+p+'.pub.json')); docs[p].pop('_pub',None)
    return docs[p]
def blk(p,b):
    r=[x for x in doc(p)['content'] if x['props']['id'].startswith(b)]; assert len(r)==1,(p,b,len(r)); return r[0]['props']
def ent(p,b,k):
    r=[e for e in blk(p,b)['text'] if e['key']==k]; assert len(r)==1,(p,b,k); return r[0]
def S(p,b,**kv):
    for k,v in kv.items(): ent(p,b,k)['value']=v
def R(p,b,k,old,new):
    e=ent(p,b,k); assert e['value'].count(old)==1,(p,b,k,old[:50],e['value'].count(old)); e['value']=e['value'].replace(old,new)
def SEO(p,t=None,d=None):
    r=doc(p)['root']['props']
    if t: r['title']=t
    if d: r['description']=d
def deep(p,b,tid,new):
    hit=[]
    def w(o):
        if isinstance(o,dict):
            if o.get('id')==tid: o['text']=new; hit.append(1)
            for v in o.values(): w(v)
        elif isinstance(o,list):
            for v in o: w(v)
    w(blk(p,b)); assert len(hit)==1,(p,tid,hit)
def num(p,old,new,name):
    q=blk(p,'design-hero-twin'); a=f'vertical-align:-.15em">{old}</span>{{{{t:t1}}}}'; assert q['html'].count(a)==1,p
    q['html']=q['html'].replace(a,a.replace(f'>{old}<',f'>{new}<')); S(p,'design-hero-twin',t90=f'{name} · {new} of 6')

# ── 1 PAID ADS ──
p='booked-appointments'; H='design-hero-twin'
num(p,6,1,'Paid Ads = Booked Appointments')
SEO(p,'Paid Ads: The Fastest Way To Get New Customers | Steven James Consulting','Paid ads are the fastest way to get new customers. My team makes the ads and runs them, and everyone who calls gets answered in seconds and booked on your calendar.')
S(p,H,t1='We Fill The Calendar With Paid Ads',t2='Paid ads are the fastest way',t3='to get new customers.',
 t4='Your ad goes in front of people ready to buy this week: the seller thinking about listing, the client researching a consult, the homeowner who needs a new roof. My team makes the ads and runs them. Everyone who calls gets answered in seconds and booked on your calendar.')
C='sys-contrast-booked-appointments'
S(p,C,t91='Paid Ads: what is typical, what you get, and the money.',t102='What happens when the ads go on',
 t104='Strangers get sent to a business with a dated website, a handful of old reviews and a phone nobody answers while the team is busy. That is how companies lose money on ads.',
 t106='A website that books and AI employees that answer, both ready before the first ad runs. Then the ads go on, and new customers have somewhere to land.',
 t96='Paid Ads is the first of the six systems, because it is the fastest way to put new customers in front of you. My team sets up the website and the answering behind it before you spend a dollar on ads. From there the ads send customers to your website, AI employees answer and book them, your reviews are the proof they check, and every name goes into CRM Mastery so they buy again.')
W='lf-what-goes-wrong-when-the-ads-come-'
S(p,W,t1='Where ad money disappears',t2='Why ads did not work the last time you tried them.')
R(p,W,'t4','It was the order things were done in.','It was what was standing behind the ads.')
R(p,W,'t6','This is why the website comes before the ads. Until there is','Until there is')
R(p,W,'t14','That is the whole reason this is system six and not the first thing we build. We fix the bucket first, on the customers you already have and the attention that costs nothing, and only then turn up the water. That order is how any real business should spend its ad money, whether it is a real estate team, a med spa or a home service company.',
 'So my team fixes the bucket and turns on the water in the same build: the website, the answering and the follow-up are ready, and then the ads run. That is how any real business should spend its ad money, whether it is a real estate team, a med spa or a home service company.')
q=blk(p,W)
for e in q['text']:
    if e['key']=='t70' : e['value']='We fix the bucket, and then we turn up the water.'
    if e['key']=='t55': e['value']='If that story is yours, the ads were not the problem. We build what was missing behind them.'
deep(p,'Section-723','Heading-721','What to expect from paid ads.')
deep(p,'Section-723','Text-722','Paid ads are the fastest road to new customers. They are not the cheapest. You pay for every person who sees the ad, and when you stop paying, the new customers from it stop too. In return, you do not have to wait. Ads can go in front of the people who need you this week. The other road is organic, the videos and posts that bring people to you without paying for each one. It can bring in as many new customers as ads do, but it takes longer and a lot more work from my team, the AI employees and you. Some owners start with ads because they want customers now. Some would rather put in the work and spend less on ads. Plenty do both. You choose the road. My team builds it, and both roads lead to the same place: your calendar.')
deep(p,'Section-711','Text-702','Riverbend Wellness & Longevity, a med spa in San Antonio. Instant follow-up went in first, connected to the calendar, with every inquiry recorded before anyone tried to act on it. Then the ads went on. It is a med spa. The AI employee does the same thing no matter what you sell.')
G='lf-what-you-get-when-ads-land-on-five'
S(p,G,t1='What You Get',t2='What happens from the day the ads go on.',t3='What has to be ready.',
 t4='Two things have to be ready before you spend a dollar: a website that books right on the page, and somebody to answer in seconds. My team builds both. Then the ads go on. Reviews, posts and follow-up keep getting stronger while the ads run, and each one makes the next ad dollar work harder.',
 t6='We start with what your customers already told us: the services they book, the questions they ask before they buy, and the words in their reviews. If you have videos and posts out there, we look at which ones made people call. Those are the messages we put money behind. So your ad is not something a stranger wrote about you in an afternoon. It is your own team, saying what already makes customers act, in front of more of the right people.',
 t14='Everything is one build, so the ad side is ready from the start. When you want more work, we turn the dial up. When the calendar is full, we turn it down. And if you open a second location, the same campaigns go in under its name.')
R(p,G,'t10','Everything behind it is already booking on its own, so ads just put more customers in front of it. We start','We start')
R(p,G,'t10','down when the busy season fills the calendar on its own','down when the busy season fills the calendar')
S(p,G,t57='Want new customers on the calendar this way?')

# ── 2 ORGANIC ──
p='automated-organic-content-engine'
num(p,1,2,'Automated Organic Content Engine')
SEO(p,None,'New customers who find you on their own. My team turns the work you do every day into videos and posts on every channel, each one sending customers to the website you own.')
S(p,H,t4='Facebook, Instagram, TikTok, YouTube and Google put you in front of new customers without charging you for each one. It takes longer than paid ads and it takes more work, and what you put out keeps working. My team turns the work you already do into videos and posts on every channel, every day.')
S(p,'sys-contrast-automated-organic-content-e',t96='The content engine is the second road new customers come in on. Paid ads are the first. Everything it puts out sends people to your website, where AI employees answer and book them. It also shows us which messages make people call, and those are the ones worth putting ad money behind.')
O='lf-why-free-attention-comes-before-pa'
S(p,O,t1='What To Expect',t2='Slower than paid ads, more work, and it keeps paying.',t3='What it costs.',
 t4='For most of my forty years in business, attention was something you bought. The phone book, the radio spot, the coupon in the mailbox. The platforms your customers are on every day do not charge you to post. So the price has moved. It is no longer money for every customer. It is work: showing up every day with something worth watching, long after the novelty wears off. Most of that work is ours.',
 t5='What it takes from you.',
 t6='More than ads do, and you should know that going in. With ads, you set a budget. With organic, you and your team have to show up: a short video from the job, an answer to a question customers always ask, your face and your voice. My team and the AI employees do the rest. We edit it, write it, post it on every channel and answer everybody who responds. The more you give us, the faster it grows.',
 t7='How long it takes.',
 t8='Ads can put you in front of customers this week. Organic builds month after month, because people need to see you a few times before they trust you. A business that stays with it can bring in as many new customers as ads do. You also have a head start: years of customers who already know your name, and they will be the first to watch.',
 t9='It shows what works.')
R(p,O,'t10','is a small test that costs nothing','is a small test')
R(p,O,'t10','When advertising gets added later, as the sixth system, we are not guessing what to put money behind. By the time a dollar goes behind a message, the people in your market have already told us it works.','If you run ads too, we put the money behind those same messages, because the people in your market have already told us they work.')
S(p,O,t70='You choose the road. Both of them lead to your calendar.')
deep(p,'Section-723','Heading-721','Where these customers land.')
deep(p,'Section-723','Text-722','Content sends people to you. The website is what catches them when they arrive. Send a crowd to a page that cannot catch them and you have shown more people the weak spot. Think of a restaurant. You do not hand out flyers until the kitchen can feed the people who walk in. So my team has the website ready, with everything you sell and every area you cover on it, before the first video goes out. Then the systems after it answer, follow up and book, so the people your videos send over are met by somebody when they get there. It is one build, and all six work together.')
R(p,'design-6','t10',', which is why this system comes before paid ads, and keeps working when the ads are off',', and it keeps working when the ads are off')
Q='lf-what-this-system-hands-to-the-next'
S(p,Q,t5='Speed to Lead catches it.')
R(p,Q,'t6','That is why the third system in the Revenue Engine is Speed to Lead. An AI employee','That is the job of Speed to Lead. An AI employee')

# ── 3 WEBSITE ──
p='premium-smart-websites'
num(p,2,3,'Premium Smart Websites')
S(p,H,t1='We Build The Website You Own')
R(p,'sys-contrast-premium-smart-websites','t96','The website is the hub, so it goes in first. It stands on','Paid ads and organic posts both bring new customers here. That is why my team has it ready before the first ad runs or the first video goes out. It stands on')
R(p,'sys-contrast-premium-smart-websites','t96','Every system after it connects back to it.','Every other system connects back to it.')
R(p,'sys-contrast-premium-smart-websites','t96',' The content engine sends people to it every day. And Paid Ads, added last, lands on it.','')
L='lf-what-system-1-hands-to-system-2'
S(p,L,t7='Why it has to be ready.')
R(p,L,'t8','Most owners do it backwards. They buy ads, send the clicks to an old website, and wonder why the phone does not ring more. We build the hub first. That way,','Most owners buy ads, send the clicks to an old website, and wonder why the phone does not ring more. We have the new website standing before you spend a dollar. That way,')
R(p,L,'t10','And it gives Paid Ads, when it is time for them, a page','And it gives Paid Ads a page')
R(p,L,'t12','every piece points home. Paid Ads, added last, once you are ready for more work, lands on a website ready to book it. It is one build, never sold in pieces. All six go in, the website first and the ads last, every time.','every piece points home. Paid Ads send new customers to a page that is ready to book them. It is one build, never sold in pieces. All six go in and work together.')

# ── 4 SPEED TO LEAD ──
p='speed-to-lead'
num(p,3,4,'Speed to Lead')
R(p,'sys-contrast-speed-to-lead','t96','Speed to Lead goes in right after the website. It is built','All roads lead here. Paid ads, organic posts, Google and referrals all end the same way: somebody reaches out, and somebody has to answer. Speed to Lead is built')
R(p,'lf-what-speed-to-lead-hands-to-system','t4','The website is the hub you own, with a page for every service and every area. The Automated Organic Content Engine puts you in front of customers every day and sends them to that website.','Paid ads bring in new customers fast. The Automated Organic Content Engine brings in the ones who find you on their own. Both send them to the website you own.')
R(p,'lf-what-speed-to-lead-hands-to-system','t16','the website and the content bring in','the ads, the content and the website bring in')

# ── 5 REVIEWS ──
p='automated-five-star-reviews'
S(p,'lf-a-stranger-does-not-buy-what-you-s',t14='Here is what happens if you try this one by itself. With a dated website, a great review has nowhere to live except a listing you do not control. With nothing bringing customers in, nobody new ever reads it. With nobody answering the phone, the customer it convinced calls and gets voicemail. Connected to the ads, the posts, the website and Speed to Lead, it has customers to ask and a place to show what they said. From there it keeps paying you for work the team already did, because every new customer becomes the next review.')
R(p,'sys-contrast-automated-five-star-reviews','t96','so it goes in after the website and Speed to Lead are in place.','so it works right behind the website and Speed to Lead.')
R(p,'sys-contrast-automated-five-star-reviews','t96','And when Paid Ads turns on, last, that same proof is what the ads show.','And that same proof goes into your paid ads and your posts, so it helps bring in the next new customer.')

# ── 6 CRM MASTERY + THE CUSTOMER HUB ──
p='crm-mastery'
num(p,4,6,'CRM Mastery and Your Customer Hub')
SEO(p,None,'New customers become repeat customers. Your own customer hub and AI employees bring past customers back for the next visit, the next sale and the referral, from the software you already run.')
V='lf-what-happens-to-your-list-every-we'
S(p,V,t15='What it gives back to the first system.',
 t16='This is the last of the six, and it makes the first one better. Your customer list shows us which offers customers say yes to, which questions they ask before they book and which words get an answer. So your paid ads and your posts are built on what your own customers already told us. And every new name they bring in goes onto the list to be followed up the same way.')
S(p,'dbr-first',t1='New customers come first, and this is what makes each one worth more. The customers on your list already bought from you once, so the answers come back quickly. It needs your website in front of it, so there is somewhere to send the people who answer. Once it is running, it is often the first system to pay you, because nobody has to win these customers over again.',
 t2='It is also the honest way to find out what your business really needs. If a list nobody had touched in years starts booking appointments, part of what you were short of was follow-up. It tells you, and it tells us, how hard to push the ads and the posts.')
R(p,'dbr-fit','t1','system 4 waits. It is one build and all six systems go in, in the same order every time. So we build the ones before it first: the Automated Organic Content Engine and Premium Smart Websites bring new customers in and fill the list, and then this one goes to work.','this system starts slow. Paid ads and the Automated Organic Content Engine bring new customers in and fill the list, and then this one goes to work.')
hub=copy.deepcopy([x for x in json.load(open('/tmp/claude-501/s/761538103771/scratchpad/sjc/home.new.json'))['content'] if x['props']['id']=='home-customer-hub'][0])
hp=hub['props'];hp['id']='crm-customer-hub'
hp['html']=re.sub(r'\s*<div style="max-width:360px">.*?</a></div>','',hp['html'],flags=re.S);assert 'h:h1' not in hp['html']
hp['links']=[];hp['text']=[e for e in hp['text'] if e['key']!='t80']
for e in hp['text']:
    if e['key']=='t2': e['value']='Your customers get a page of their own, with your name on it.'
    if e['key']=='t3': e['value']='Most businesses have one way to bring a customer back: hope they remember. A customer hub gives them a reason to come back on their own.'
    if e['key']=='t4': e['value']='It opens on their phone. They go there to check their next visit, and while they are there, they see what else you do. Almost nobody has one.'
c=doc(p)['content']; c.insert(2,hub)

# ── THE OTHER PAGES ──
R('ai-implementation','lf-radio-tv-and-a-payroll','t10','The amplifier is plugged into six things, and they go in the same order every time. The website gives customers a place to go. The content engine keeps the business showing up. Speed to Lead answers them. Reviews show them proof. CRM Mastery goes back to past customers for the next visit, the next sale and the next service. Paid ads come last.',
 'The amplifier is plugged into six things, in the order a customer meets them. Paid ads bring in new customers fast. The content engine brings in the ones who find you on their own. The website gives them a place to land. Speed to Lead answers and books them. Reviews turn a happy customer into proof for the next one. CRM Mastery brings them back for the next visit, the next sale and the next service.')
R('about','design-7','t5','The website comes first, because that is where every customer lands.','The website sits in the middle, because that is where every new customer lands.')
R('about','lf-the-same-map-i-drew-in-2008','t12','The order never changes either. The website goes in first, because everything else needs somewhere to send people. Paid advertising goes in last, after the business is ready to catch every call it pays for.','Paid ads and organic posts bring in the new customers. The website and Speed to Lead turn them into appointments. The reviews and your customer list bring them back, and they bring their friends.')
Z='lf-for-you-the-website-is-only-the-fr'
R('portfolio',Z,'t4','Everything above is the first of six systems, the website.','Everything above is one of six systems, the website, where every new customer lands.')
R('portfolio',Z,'t12','Speed to Lead answers every call','Paid Ads = Booked Appointments brings in new customers fast. The Automated Organic Content Engine brings in the ones who find you on their own. Speed to Lead answers every call')
R('portfolio',Z,'t12',' The Automated Organic Content Engine puts the business in front of customers every day. Paid Ads = Booked Appointments goes in last. That order never changes, because each system needs the one before it. It is one build',' It is one build')
F='dfy-fifteen-stages'
S('done-for-you',F,t170='Ads sending people into a business that is not ready for them: a voicemail box, a website nobody can book on and forty reviews. That is how people lose money on ads.',
 t172='The fastest way to get new customers. By this stage the website books and AI employees answer, so the ads go on and every person they bring in gets answered and booked. You decide how much to spend and when to turn it up.')
S('done-for-you','lf-done-for-you-revenue-engine',t4='Inside the fifteen stages sit six business systems. Two bring in new customers: paid ads and organic. Two turn them into appointments: the website and Speed to Lead. Two make every customer worth more: five star reviews and CRM Mastery. Connected so they run as one, they are the Revenue Engine.',
 t6='The stages are the order we build in, so everything is ready to catch new customers when they come. Paid Ads = Booked Appointments is stage twelve. The Automated Organic Content Engine is stage nine. Premium Smart Websites is stage seven. Speed to Lead is built across stages two and six: the one phone number, and the AI employees trained to answer on it in seconds. Automated Five Star Reviews is stage ten. CRM Mastery is stage eleven.')
R('apply','apply-two-ways','b8','The team on camera, seen every day, and paid ads added last.','New customers two ways: paid ads, and your team on camera, seen every day.')
B='lf-a-big-audience-and-nothing-to-sell'; e=ent('funnel-hack-live',B,'t8')
e['value']='I check six things, in the order a customer meets them. Is the business running ads, and are the ads any good? Does it show up online every day, and does every post send people to the website? Is there a website the business owns that books right on the page? Does a call or a form get answered in seconds, or in days? Is every customer asked for a review after every visit? Does anybody go back to past customers for the next treatment, the next move or the next tune-up? Those are the six systems in our Revenue Engine. The first two bring in new customers. The next two book them. The last two bring them back.'
Y='lf-how-to-get-your-own-setup-looked-a'
R('funnel-hack-live',Y,'t6','Fix it in the order I keep score in. The website goes in first, because it is where every other system sends people. Then the answering, so no call or form waits.','Fix what loses new customers first. That is the website, because it is where every ad and every post sends people, and the answering, so no call or form waits. Now you are ready for new customers. Paid ads are the fastest way to get them. Posting every day takes longer and takes more work, and it keeps working after you post.')
R('funnel-hack-live',Y,'t6',' Then the content, every day, sending people back to the website. Paid ads go in last, when the rest is ready to catch what they bring. My team',' My team')
R('funnel-hack-live',Y,'t8',' The order is the one you watch me keep score in. The website goes in first and paid ads go in last, every time. It is one build',' It is one build')
R('clinics-and-med-spas','cms-five-holes','t155','The ads go in last, once the website, the answering and the reviews are ready to catch what they bring.','It is the fastest way to put new clients on the calendar.')
R('clinics-and-med-spas','cms-five-holes','t117','Attention on social media is free. Every piece is a door into a website you own, instead of an ad you pay for every time somebody sees it.','It takes longer than ads and more work, and it keeps working after you post. Every piece is a door into a website you own.')

# ── MENU: reorder whole links so words and destinations stay together ──
ORD=['/booked-appointments','/automated-organic-content-engine','/premium-smart-websites','/speed-to-lead','/automated-five-star-reviews','/crm-mastery']
n=doc('nav')['content'][0]['props'];hk={l['key']:l['href'] for l in n['links']};groups=0
pat=re.compile(r'<a href="\{\{h:(h\d+)\}\}"(?:(?!</a>).)*?</a>',re.S)
ms=[m for m in pat.finditer(n['html']) if hk.get(m.group(1)) in ORD]
print('menu links',len(ms)); assert len(ms)%6==0
h=n['html']
for g in range(len(ms)//6-1,-1,-1):
    G6=ms[g*6:g*6+6]; by={hk[m.group(1)]:m.group(0) for m in G6}; assert set(by)==set(ORD)
    for i in range(5,-1,-1):
        t,k=re.subn(r'>[1-6]</span>',f'>{i+1}</span>',by[ORD[i]]); assert k==1
        h=h[:G6[i].start()]+t+h[G6[i].end():]
n['html']=h

PO={'booked-appointments':('6-paid-ads','paid-ads'),'automated-organic-content-engine':('1-content-engine','content-engine'),'premium-smart-websites':('2-websites','websites'),'speed-to-lead':('3-speed-to-lead','speed-to-lead'),'automated-five-star-reviews':('5-five-star-reviews','five-star-reviews'),'crm-mastery':('4-crm-mastery','crm-mastery')}
for p,(a,b) in PO.items():
    q=blk(p,'design-hero-twin');o=f'2026-12-16-sys{a}-poster.jpg';assert q['html'].count(o)>=1,p;q['html']=q['html'].replace(o,f'2026-12-26-sys-{b}-poster-b.jpg')
from found import foundation,TXT
for p in PO:
    c=doc(p)['content']; i=[k for k,x in enumerate(c) if x['type']=='Section' and 'strip' in x['props']['id']][0]; c.insert(i+1,foundation(TXT[p]))
from found import roads
def after_hero(p,*bs):
    c=doc(p)['content']
    for i,b in enumerate(bs): c.insert(1+i,b)
# ── HOME SERVICE ──
p='home-service-acquisitions'
SEO(p,'More Booked Jobs For Your Home Service Company | Steven James Consulting','New customers for your home service company from paid ads and organic, every call answered in seconds and booked. For owners who want to grow and investors buying home service companies.')
S(p,'ret-hero',t1='For Home Service Companies',t2='More Booked Jobs For Your Home Service Company',t4='New customers find you, your phone gets answered day or night, and the job lands on the calendar. My team builds it and runs it, whether you have run your company for twenty years or you just bought it. Your team does the work.')
S(p,'ret-who',t2='You run one company, or you are buying several. Both need more booked jobs.',
 t3='Maybe you built the company yourself and you want it to grow past your own hours. Maybe you are buying one, three or five mom-and-pop companies: HVAC, plumbing, the trades people need every season. Either way there is a small team, a customer list going back years, and a phone that somebody has to answer.',
 t4='Most of these are good businesses that never had systems. The website is dated, the reviews come in when somebody remembers to ask, the customer list sits in a drawer, and the marketing plan is the owner\'s reputation. That holds until the owner is busy, tired or gone.',
 t5='We put the website, the marketing and the AI employees under the team you already have, the same way every time, in every company you own.')
S(p,'ret-zillow',t1='If you ever sell',t4='The trucks, the team and the customer list are already there. What is missing is the machine that turns them into booked work, without anybody remembering to do it.')
S(p,'ret-five-holes',t91='Five places a home service company loses the job.',t103='A site somebody\'s nephew built in 2014. Slow on a phone, no booking, and half the services are missing.',
 t105='A premium website with a page for every service and every town you cover, and booking right on the page. If you just bought the company, the new name goes on once and goes on right.',t107='The homeowner who looks you up sees a professional company they can book right then.')
R(p,'ret-five-holes','t135','We call it CRM Mastery.','They also get a customer hub, a page of their own on their phone, where they see the next visit and what else you do. We call it CRM Mastery.')
S(p,'ret-see-it-working',t8='Two completely different businesses, running the same systems. A home service company has the team ready to handle the work it books, and that is where the system does the most.')
S(p,'ret-how-it-works',t4='A discovery call about your company, the jobs you want more of, and any companies you plan to buy.',t6='A couple of hours with whoever runs the company day to day. We pull the rest from what is already online and in the customer list.')
R(p,'ret-how-it-works','t10','The next company you buy gets the same playbook, faster.','If you buy another company, it gets the same playbook, faster.')
S(p,'ret-the-math',t4='You get your price on the discovery call.',t5='We work with a handful of businesses at a time, so every one gets my team\'s full attention and me personally on the account.')
S(p,'ret-later',t1='If you own more than one',t2='One playbook for every company you own.')
after_hero(p,roads(t23='The fastest way to get new customers. Your ad goes in front of the homeowner whose air conditioner quit today.',t37='Short videos from the job. My team and the AI employees do the rest.'),
 foundation("Run ads with nobody answering the phone and you paid for a job the next company got. Post every day with a website that can't book and it's the same story. So my team puts the foundation in place first, and then we bring the customers."))
# ── REAL ESTATE ──
p='real-estate-teams'
S(p,'ret-hero',t4='New buyers and sellers find your team, somebody answers in seconds, and the appointment lands on the right agent\'s calendar. My team already built it for an agent with twenty years in the business, and we build the same system for your team.')
R(p,'ret-five-holes','t145','We call it CRM Mastery.','They also get a client hub, a page of their own on their phone with your team\'s name on it. We call it CRM Mastery.')
after_hero(p,roads(t2='New buyers and sellers come in two ways. We do both.',t23='The fastest way to get new buyers and sellers. Your ad goes in front of people thinking about a move right now.',t33='Slower. It builds month after month, and it can bring in as many buyers and sellers as ads do.',t37='You and your agents have to show up on camera. My team and the AI employees do the rest.'),
 foundation("Buy leads with nobody ready to answer, and they sign with the agent who did. Post every listing with a website that can't book, and the buyer goes back to Zillow. So my team puts the foundation in place first, and then we bring the buyers and sellers.",pull='Foundation first. Then we bring the buyers and sellers.'))
# ── MED SPAS ──
p='clinics-and-med-spas'
SEO(p,'Med Spas: More New Clients, Booked On Your Calendar | Steven James Consulting','New med spa clients from paid ads and organic, every lead answered in seconds and every consult booked, already running in a weight-loss med spa in Texas.')
S(p,'cms-hero',t2='More New Clients, Booked On Your Calendar',t4='New clients find you, every lead gets answered in seconds, and the consultation lands on your calendar. A weight-loss med spa in Texas runs on the system my team built, and we build the same one for you. Your providers do the work.')
R(p,'cms-five-holes','t145','We call it CRM Mastery:','They also get a wellness hub, a page of their own on their phone with your name on it, where they see their next visit and what else you offer. We call it CRM Mastery:')
after_hero(p,roads(t2='New clients come in two ways. We do both.',t23='The fastest way to get new clients. Your ad goes in front of the woman looking for a treatment this week.',t33='Slower. It builds month after month, and it can bring in as many new clients as ads do.',t37='You and your providers have to show up on camera. My team and the AI employees do the rest.'),
 foundation("Run ads with nobody answering at 9 PM, and she books with the next med spa. Post every day with nobody watching the messages, and it's the same story. So my team puts the foundation in place first, and then we bring the clients.",pull='Foundation first. Then we bring the clients.'))
# ── THREE MORE PAGES CARRY THE FOUNDATION ──
after_hero('done-for-you',foundation("Everybody wants the new customers. If the business can't answer them, book them and remember them, the ads and the posts are wasted. That is why Done For You is fifteen stages and not one. My team builds the foundation, and then we bring the customers to it."))
after_hero('funnel-hack-live',foundation("This is what I look for on every show. The owner wants more customers, so they buy ads or start posting. Then I call the business and nobody picks up. I open the website and I can't book. The customers were there. The foundation wasn't."))
after_hero('ai-implementation',foundation("Paid ads and daily posts bring new customers in. AI Implementation is what gets the business ready to handle them. If nobody answers, nobody books and nothing is written down, more customers only means more people you lose."))
if __name__=='__main__':
    for p,d in docs.items():
        for b in d['content']:
            q=b['props']
            if isinstance(q.get('html'),str) and q.get('text') is not None:
                s=set(re.findall(r'\{\{t:(\w+)\}\}',q['html']));assert s<={e['key'] for e in q['text']},(p,q['id'])
        r=st.call('PUT','/api/puck',{'page':p,'site':'sjc-website','data':d});print(p,r.get('ok'))
