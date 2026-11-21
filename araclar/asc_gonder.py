# Hazır (PREPARE_FOR_SUBMISSION) App Store sürümünü incelemeye gönderir. Yalnız Emre "gönder" dediğinde çalıştırılır.
import jwt, time, json, os, urllib.request, urllib.error
KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']; BUNDLE=os.environ.get('BUNDLE','com.anduv.legendheads'); VER=os.environ['VERSION']
KEY=open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read(); log=[]; out={'adimlar':[]}
def tok(): return jwt.encode({'iss':ISS,'exp':int(time.time())+900,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
def api(m,p,b=None):
    r=urllib.request.Request('https://api.appstoreconnect.apple.com/'+p,method=m,data=json.dumps(b).encode() if b is not None else None,headers={'Authorization':'Bearer '+tok(),'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as f: t=f.read(); return json.loads(t) if t else {}
    except urllib.error.HTTPError as e: log.append(f'{m} {p} -> {e.code} {e.read().decode()[:1500]}'); return None
AID=api('GET',f'v1/apps?filter[bundleId]={BUNDLE}')['data'][0]['id']
v=next(x for x in api('GET',f'v1/apps/{AID}/appStoreVersions?filter[platform]=IOS&limit=5')['data'] if x['attributes']['versionString']==VER)
out['surum']=[VER,v['attributes']['appStoreState']]
subs=api('GET',f'v1/reviewSubmissions?filter[app]={AID}&filter[platform]=IOS&limit=20')['data']
s=next((x for x in subs if x['attributes']['state'] in ('READY_FOR_REVIEW',)),None)
if not s:
    r=api('POST','v1/reviewSubmissions',{'data':{'type':'reviewSubmissions','attributes':{'platform':'IOS'},'relationships':{'app':{'data':{'type':'apps','id':AID}}}}}); s=r and r['data']
if s:
    items=api('GET',f"v1/reviewSubmissions/{s['id']}/items")['data']
    if not items:
        if api('POST','v1/reviewSubmissionItems',{'data':{'type':'reviewSubmissionItems','relationships':{'reviewSubmission':{'data':{'type':'reviewSubmissions','id':s['id']}},'appStoreVersion':{'data':{'type':'appStoreVersions','id':v['id']}}}}}) is not None: out['adimlar'].append('sürüm başvuruya eklendi')
    r=api('PATCH',f"v1/reviewSubmissions/{s['id']}",{'data':{'type':'reviewSubmissions','id':s['id'],'attributes':{'submitted':True}}})
    if r: out['adimlar'].append('GÖNDERİLDİ: '+r['data']['attributes']['state'])
time.sleep(5)
out['son']=[x['attributes']['versionString']+' '+x['attributes']['appStoreState'] for x in api('GET',f'v1/apps/{AID}/appStoreVersions?filter[platform]=IOS&limit=3')['data']]
out['hatalar']=log; json.dump(out,open('durum.json','w'),ensure_ascii=False,indent=1); print(json.dumps(out,ensure_ascii=False,indent=1))
