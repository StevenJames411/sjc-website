import json
P=lambda n:f'file:///tmp/claude-501/s/761538103771/scratchpad/sjc/vid/pics/{n}.jpg'
def card(inner,bg='#14110d'): return f'<div class="c" style="background:{bg}">{inner}</div>'
def head(ic,t,s): return f'<div class="hd"><div class="av">{ic}</div><div><b>{t}</b><i>{s}</i></div></div>'
def msgs(title,sub,*m):
    h=''.join(f'<div class="m {k}">{t}</div>' if k!='s' else f'<div class="st">{t}</div>' for k,t in m)
    return card(head(title[0],title,sub)+f'<div class="ms">{h}</div>','#fff')
def notif(*n):
    return card('<div class="nt">'+''.join(f'<div class="n"><div class="ph">✆</div><div><b>{a}</b><i>{b}</i></div><em>{t}</em></div>' for a,b,t in n)+'</div>','linear-gradient(160deg,#2b3a55,#0f1624)')
def duo(a,b): return card('<div class="duo">'+''.join(f'<div><u>{x[0]}</u><h2>{x[1]}</h2><p>{x[2]}</p></div>' for x in (a,b))+'</div>')
def cal(title,note):
    names=['Smith','Garcia','Lee','Brown','Davis','Lopez','Clark','Young','Hall','Allen','King','Reed','Scott','Baker','Perez','Cook','Diaz','Ward','Price','Ross']
    d=['Mon','Tue','Wed','Thu','Fri'];g=''.join(f'<b>{x}</b>' for x in d)+''.join(f'<span class="k{i*7%4}">{n}</span>' for i,n in enumerate(names))
    return card(f'<div class="ct"><b>{title}</b><em>{note}</em></div><div class="cal">{g}</div>','#fff')
def ad(img,co,txt,btn,tag='Sponsored'): return card(f'<div class="ad"><div class="im" style="background-image:url({P(img)})"></div><div class="tx"><i>{tag}</i><b>{co}</b><p>{txt}</p><span class="bt">{btn}</span></div></div>','#fff')
def site(img,co,h,btn): return card(f'<div class="bar"><s></s><s></s><s></s><em>yourcompany.com</em></div><div class="site" style="background-image:linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,.15)),url({P(img)})"><i>{co}</i><h3>{h}</h3><span class="bt">{btn}</span></div>','#fff')
def days(t): return card(f'<h1>{t}</h1><div class="days">'+''.join(f'<div><b>{d}</b><span>▶</span></div>' for d in ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])+'</div>')
def rev(n,t): return card(f'<div class="rv"><div class="stars">★★★★★</div><p>“{t}”</p><b>{n}</b></div>','#fff')
def big(k,t,s): return card(f'<div class="bg"><u>{k}</u><h1>{t}</h1><p>{s}</p></div>')
def hub(title,*r): return card(f'<div class="ct"><b>{title}</b><em>My page</em></div><div class="rows">'+''.join(f'<div class="r{" on" if o else ""}"><b>{a}</b><i>{b}</i></div>' for a,b,o in r)+'</div>','#fff')
AC='AC stopped working. Can somebody come tomorrow?'
C={
'0-home':[('come',duo(('Paid ads','Fast','The quickest way in'),('Organic','Builds','More customers every month')),'both'),
 ('none',notif(('Missed call','New customer','2:14 PM'),('Missed call','New customer','3:02 PM'),('Missed call','New customer','3:40 PM')),'So'),
 ('website',site('tech3','Your Company','Cold air, back on today.','Book Now'),'Somebody'),
 ('Somebody',msgs('New customer','Tuesday 9:14 PM',('i',AC),('o','Yes! I have 9:00 or 11:00 open tomorrow. Which works for you?')),'Then'),
 ('Then',cal('This Week','Full'),'work.')],
'1-paid-ads':[('fastest',ad('tech3','Your Company','AC not cooling? We can be there this week.','Book Now'),"They're"),
 ("They're",duo(('Speed','Fastest','They find you this week'),('Cost','Not cheapest','You pay for every one')),'But'),
 ('Your',ad('facial3','Your Med Spa','Ready for smoother skin? See what is open this week.','Book Now'),"Here's"),
 ('If',notif(('Missed call','From your ad','6:48 PM'),('Missed call','From your ad','7:15 PM'),('Missed call','From your ad','8:02 PM')),'So'),
 ('website',msgs('New customer','From your ad, 8:02 PM',('i','I saw your ad. Do you have anything this week?'),('o','We do! Thursday at 10:00 or 2:00. Want one of those?')),'Then'),
 ('Then',cal('This Week','Full'),'Got')],
'2-organic':[('Videos',days('A new post every day'),"It's"),
 ('slower',duo(('Paid ads','Faster','Stop paying and they stop'),('Organic','Slower','Keeps working after you post')),'You'),
 ('camera.',ad('tech3','Your Company','“Three things to check before you call for AC repair.”','Watch','Your team’s video'),'Stay'),
 ('bring',cal('This Week','Full'),'And'),
 ('Just',msgs('New message','From your video',('i','I watched your video. Can you look at my AC?'),('o','Glad you reached out! I have Wednesday at 9:00 or 1:00. Which one?')),'Got')],
'3-websites':[('Every',duo(('Paid ads','→ Website','Every ad sends them here'),('Organic','→ Website','Every post sends them here')),'A'),
 ("homeowner's",site('tech3','Your Company','Need us tonight? We answer.','Book Now'),'woman'),
 ('woman',site('facial3','Your Med Spa','Skin you love.','Book A Consult'),'buyer'),
 ('buyer',site('family0','Your Real Estate Team','Find the one that feels like home.','See Homes'),'They'),
 ('proof,',rev('A happy customer','They answered right away and showed up when they said they would.'),'lets'),
 ('book',msgs('Your Company','Booked from the website',('o','You are booked! Thursday at 10:00 AM. See you then.'),('i','Perfect, thank you!')),'Got')],
'4-speed-to-lead':[('ads,',big('All roads lead to','Your business','And somebody has to answer'),'Somebody'),
 ('text',msgs('New customer','Saturday 9:14 PM',('i',AC),('s','No reply')),'The'),
 ('first',msgs('The next company','Saturday 9:16 PM',('i',AC),('o','We can! Does 9:00 AM work?')),'So'),
 ('AI',msgs('New customer','Answered in seconds',('i',AC),('o','Yes! I have 9:00 or 11:00 open. Which works for you?'),('i','9:00 please')),'book'),
 ('book',cal('Your Calendar','Booked'),'Without'),
 ],
'5-five-star-reviews':[('safest.',rev('A happy customer','On time, clean, and the price was the price. I would call them again.'),'Before'),
 ('Before',duo(('Before they','Call you','They look you up'),('And they read','Your reviews','What other customers said')),'So'),
 ('employees',msgs('Your Company','After the visit',('o','Thank you for having us today! Would you share how it went? It takes a minute.'),('i','Happy to!')),'words'),
 ('words',rev('A new customer','So easy to book, and they took great care of us.'),'helps'),
 ('helps',cal('This Week','Full'),'Got')],
'6-crm-mastery':[('customers',big('Your customer list','They already know you','And most of them never hear from you again'),'So'),
 ('page',hub('Your Company',('Your next visit','Thursday, 10:00 AM',1),('Message us','We answer right away',0),('See what else we do','Pick your next service',0)),'They'),
 ('check',hub('Your Next Visit',('Thursday, 10:00 AM','You are booked',1),('Add to my calendar','One tap',0),('Need a new time?','Change it here',0)),'and'),
 ('see',hub('What Else We Do',('Spring tune-up','Book it',1),('Water heater check','Book it',0),('Air filters, delivered','Add it',0)),"That's"),
 ("That's",msgs('Your customer','From their page',('i','Can you add the tune-up to my visit?'),('o','Done! It is on your Thursday visit.')),'Almost')],
}
CSS='''*{margin:0;box-sizing:border-box;font-style:normal;text-decoration:none}body{background:transparent;font-family:"Avenir Next",-apple-system,sans-serif}
.c{width:860px;height:480px;border-radius:34px;overflow:hidden;border:5px solid #d9924f;padding:28px 32px;display:flex;flex-direction:column;color:#171310}
.hd{display:flex;gap:20px;align-items:center;border-bottom:2px solid #e6e6ea;padding-bottom:16px}.av{width:68px;height:68px;border-radius:50%;background:linear-gradient(#e6a566,#b5672b);color:#fff;font-weight:700;font-size:34px;display:grid;place-items:center}.hd b{display:block;font-size:35px;line-height:1.1}.hd i{font-size:27px;color:#666}
.ms{flex:1;display:flex;flex-direction:column;justify-content:center;gap:10px;padding-top:12px}.m{text-wrap:balance;font-size:34px;line-height:1.2;padding:15px 24px;border-radius:28px;max-width:86%;font-weight:500}.i{background:#e7e7ec;align-self:flex-start}.o{background:#0a7cff;color:#fff;align-self:flex-end}.st{align-self:flex-start;font-size:31px;color:#c02a1d;font-weight:700;padding-left:14px}
.nt{flex:1;display:flex;flex-direction:column;justify-content:center;gap:16px}.n{display:flex;align-items:center;gap:22px;background:rgba(255,255,255,.93);border-radius:26px;padding:17px 26px}.ph{width:72px;height:72px;border-radius:18px;background:#e0392b;color:#fff;font-size:44px;display:grid;place-items:center}.n b{display:block;font-size:37px;line-height:1.1}.n i{font-size:29px;color:#444}.n em{margin-left:auto;font-size:28px;color:#555}
.duo{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:22px}.duo>div{background:#241d16;border-radius:24px;padding:26px 16px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:#fff}.duo u,.bg u{color:#f0b178;font-size:33px;font-weight:700}.duo h2{font-size:50px;line-height:1.1;margin:14px 0 16px;white-space:nowrap}.duo p{font-size:30px;line-height:1.25;text-wrap:balance}
.ct{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}.ct b{font-size:42px}.ct em{background:#1f8a4c;color:#fff;font-weight:700;font-size:29px;border-radius:40px;padding:6px 26px}
.cal{flex:1;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:auto repeat(4,1fr);gap:9px}.cal b{text-align:center;font-size:28px;color:#555}.cal span{border-radius:12px;color:#fff;font-weight:600;font-size:29px;display:grid;place-items:center}.k0{background:#c77a36}.k1{background:#2f6fb5}.k2{background:#2c8a57}.k3{background:#7a5bb0}
.ad{flex:1;display:grid;grid-template-columns:44% 1fr;gap:28px}.im{border-radius:20px;background-size:cover;background-position:center 15%}.tx{display:flex;flex-direction:column;justify-content:center;align-items:flex-start}.tx i{font-size:27px;color:#777}.tx b{font-size:39px}.tx p{text-wrap:pretty;font-size:34px;line-height:1.25;margin:14px 0 22px}.bt{background:#c77a36;color:#fff;font-weight:700;font-size:33px;border-radius:40px;padding:12px 36px}
.bar{display:flex;gap:11px;align-items:center;margin:-10px 0 16px}.bar s{width:20px;height:20px;border-radius:50%;background:#d0d0d4}.bar em{font-size:27px;color:#666;margin-left:18px}.site{flex:1;border-radius:18px;background-size:cover;background-position:center;color:#fff;padding:24px 36px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}.site i{font-size:30px;color:#f3b880;font-weight:700}.site h3{text-wrap:balance;font-size:50px;line-height:1.1;margin:10px 0 24px;max-width:520px}
h1{color:#fff;font-size:52px;text-align:center;margin:50px 0 34px;line-height:1.12}.days{display:grid;grid-template-columns:repeat(7,1fr);gap:12px}.days div{background:#241d16;border-radius:18px;text-align:center;padding:22px 0;color:#fff}.days b{font-size:32px;display:block;margin-bottom:24px}.days span{display:grid;place-items:center;width:72px;height:72px;margin:auto;border-radius:50%;background:#c77a36;font-size:31px;padding-left:5px}
.rv{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}.stars{font-size:78px;color:#f5a81c;letter-spacing:6px;line-height:1}.rv p{text-wrap:balance;font-size:41px;line-height:1.28;margin:24px 0;font-weight:500}.rv b{font-size:31px;color:#666}
.bg{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}.bg h1{font-size:66px;margin:22px 0}.bg p{color:#fff;font-size:35px}
.rows{flex:1;display:flex;flex-direction:column;gap:14px}.r{flex:1;border-radius:20px;background:#f2ece4;display:flex;justify-content:space-between;align-items:center;padding:0 28px}.r b{font-size:35px}.r i{font-size:30px;color:#6a5a49}.on{background:#c77a36;color:#fff}.on i{color:#fff}'''
if __name__=='__main__':
    json.dump([{'n':f'{k}-{i}','h':c} for k,v in C.items() for i,(a,c,b) in enumerate(v)],open('cards.json','w'));open('cards.css','w').write(CSS)
