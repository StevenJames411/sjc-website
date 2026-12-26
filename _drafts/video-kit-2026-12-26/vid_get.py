import os,requests,sys,time
k=[l.split('=',1)[1].strip().strip('"\'') for l in open(os.path.expanduser('~/SJC/AI-Employee-Dashboard/.env')) if l.startswith('HEYGEN_API_KEY=')][0]
i,out,wait=sys.argv[1],sys.argv[2],int(sys.argv[3]);t=time.time()
while time.time()-t<wait:
    d=requests.get('https://api.heygen.com/v3/videos/'+i,headers={'X-Api-Key':k},timeout=30).json()['data']
    if d['status']=='completed':
        open(out,'wb').write(requests.get(d['video_url'],timeout=60).content);print('got',d['duration'],d['title']);sys.exit()
    if d['status']=='failed': sys.exit('failed')
    time.sleep(6)
print('still',d['status'])
