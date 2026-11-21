# Legend Heads App Store sayfasını hazırlar (CI). Kaptan Mecit'in 4.3 reddini aşan düzenin aynısı:
# reddedilen sürümü yeni sürüm numarasına çevirir, derlemeyi bağlar, TR/EN metinleri ve alt başlığı yazar,
# gizlilik/destek bağlantısını düzeltir, ekran görüntülerini (iPhone 6.7" + iPad 13") baştan yükler,
# inceleme notunu yazar, Çin anakarasını satıştan çıkarır. İNCELEMEYE GÖNDERMEZ (son düğme Emre'nin).
import jwt, time, json, os, glob, hashlib, urllib.request, urllib.error
KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']; BUNDLE=os.environ.get('BUNDLE','com.anduv.legendheads')
VER=os.environ['VERSION']; BNO=os.environ.get('BUILD_NO',''); EKRAN=os.environ.get('EKRAN','1')=='1'
KEY=open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read()
M=json.load(open('store/lh/metin.json')); URL=M['url']
log=[]; out={'adimlar':[]}
def ok(s): out['adimlar'].append(s); print(s)
def tok(): return jwt.encode({'iss':ISS,'exp':int(time.time())+900,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
def api(m,p,b=None):
    r=urllib.request.Request('https://api.appstoreconnect.apple.com/'+p,method=m,data=json.dumps(b).encode() if b is not None else None,headers={'Authorization':'Bearer '+tok(),'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as f: t=f.read(); return json.loads(t) if t else {}
    except urllib.error.HTTPError as e: log.append(f'{m} {p} -> {e.code} {e.read().decode()[:700]}'); return None
def dil(loc): return M['tr'] if loc.startswith('tr') else M['en']
def bitir():
    out['hatalar']=log; json.dump(out,open('durum.json','w'),ensure_ascii=False,indent=1); print(json.dumps(out,ensure_ascii=False,indent=1))

APP=api('GET',f'v1/apps?filter[bundleId]={BUNDLE}')['data'][0]; AID=APP['id']; AD=APP['attributes']['name']
vs=api('GET',f'v1/apps/{AID}/appStoreVersions?filter[platform]=IOS&limit=10')['data']
out['surumler']=[[x['attributes']['versionString'],x['attributes']['appStoreState']] for x in vs]
v=next((x for x in vs if x['attributes']['appStoreState'] in ('PREPARE_FOR_SUBMISSION','DEVELOPER_REJECTED','REJECTED','METADATA_REJECTED','INVALID_BINARY')),None)
if not v:
    r=api('POST','v1/appStoreVersions',{'data':{'type':'appStoreVersions','attributes':{'platform':'IOS','versionString':VER},'relationships':{'app':{'data':{'type':'apps','id':AID}}}}})
    v=r and r['data']
if not v: bitir(); raise SystemExit('düzenlenebilir sürüm açılamadı')
VID=v['id']
api('PATCH',f'v1/appStoreVersions/{VID}',{'data':{'type':'appStoreVersions','id':VID,'attributes':{'versionString':VER,'copyright':'2026 Mr. Anduv!'}}})
ok(f"sürüm {v['attributes']['versionString']} ({v['attributes']['appStoreState']}) -> {VER}")
ILK=all(s[1]!='READY_FOR_SALE' for s in out['surumler'])

# derleme
if BNO:
    b=None
    for i in range(60):
        r=api('GET',f'v1/builds?filter[app]={AID}&filter[version]={BNO}&limit=1')
        if r and r['data'] and r['data'][0]['attributes']['processingState']=='VALID': b=r['data'][0]; break
        time.sleep(30)
    if b:
        api('PATCH',f"v1/builds/{b['id']}",{'data':{'type':'builds','id':b['id'],'attributes':{'usesNonExemptEncryption':False}}})
        if api('PATCH',f'v1/appStoreVersions/{VID}/relationships/build',{'data':{'type':'builds','id':b['id']}}) is not None: ok(f'derleme {BNO} bağlandı')
    else: log.append(f'derleme {BNO} VALID olmadı')

# uygulama bilgisi: alt başlık, gizlilik bağlantısı (her dilde), İngilizce bilgi sayfası
infos=api('GET',f'v1/apps/{AID}/appInfos')['data']
info=next((i for i in infos if i['attributes'].get('appStoreState')!='READY_FOR_SALE' and i['attributes'].get('state')!='READY_FOR_DISTRIBUTION'),infos[0])
ils=api('GET',f'v1/appInfos/{info["id"]}/appInfoLocalizations')['data']
if not any(l['attributes']['locale'].startswith('en') for l in ils):
    r=api('POST','v1/appInfoLocalizations',{'data':{'type':'appInfoLocalizations','attributes':{'locale':'en-US','name':AD,'subtitle':M['en']['subtitle'],'privacyPolicyUrl':URL},'relationships':{'appInfo':{'data':{'type':'appInfos','id':info['id']}}}}})
    if r: ils.append(r['data']); ok('en-US bilgi sayfası açıldı')
for l in ils:
    r=api('PATCH',f'v1/appInfoLocalizations/{l["id"]}',{'data':{'type':'appInfoLocalizations','id':l['id'],'attributes':{'subtitle':dil(l['attributes']['locale'])['subtitle'],'privacyPolicyUrl':URL}}})
    if r is not None: ok('alt başlık + gizlilik '+l['attributes']['locale'])

# sürüm metinleri
locs=api('GET',f'v1/appStoreVersions/{VID}/appStoreVersionLocalizations')['data']
if not any(l['attributes']['locale'].startswith('en') for l in locs):
    r=api('POST','v1/appStoreVersionLocalizations',{'data':{'type':'appStoreVersionLocalizations','attributes':{'locale':'en-US','description':M['en']['description'],'keywords':M['en']['keywords']},'relationships':{'appStoreVersion':{'data':{'type':'appStoreVersions','id':VID}}}}})
    if r: locs.append(r['data']); ok('en-US sürüm sayfası açıldı')
for l in locs:
    d=dil(l['attributes']['locale'])
    a={k:d[k] for k in ('description','keywords','promotionalText')}; a.update(supportUrl=URL,marketingUrl=URL)
    if not ILK: a['whatsNew']=d['whatsNew']
    if api('PATCH',f'v1/appStoreVersionLocalizations/{l["id"]}',{'data':{'type':'appStoreVersionLocalizations','id':l['id'],'attributes':a}}) is not None: ok('metin '+l['attributes']['locale'])

# ekran görüntüleri
def yukle(SID,files):
    n=0
    for f in files:
        b=open(f,'rb').read()
        r=api('POST','v1/appScreenshots',{'data':{'type':'appScreenshots','attributes':{'fileName':os.path.basename(f),'fileSize':len(b)},'relationships':{'appScreenshotSet':{'data':{'type':'appScreenshotSets','id':SID}}}}})
        if not r: continue
        sid=r['data']['id']
        for op in r['data']['attributes']['uploadOperations']:
            q=urllib.request.Request(op['url'],method=op['method'],data=b[op['offset']:op['offset']+op['length']],headers={h['name']:h['value'] for h in op['requestHeaders']})
            urllib.request.urlopen(q).read()
        if api('PATCH',f'v1/appScreenshots/{sid}',{'data':{'type':'appScreenshots','id':sid,'attributes':{'uploaded':True,'sourceFileChecksum':hashlib.md5(b).hexdigest()}}}) is not None: n+=1
    return n
if EKRAN:
    HEDEF={'APP_IPHONE_67':'iphone','APP_IPAD_PRO_3GEN_129':'ipad'}
    for l in locs:
        kod='tr' if l['attributes']['locale'].startswith('tr') else 'en'
        sets=api('GET',f'v1/appStoreVersionLocalizations/{l["id"]}/appScreenshotSets?limit=50')['data']
        for s in sets:
            for sc in api('GET',f'v1/appScreenshotSets/{s["id"]}/appScreenshots?limit=50')['data']: api('DELETE',f'v1/appScreenshots/{sc["id"]}')
            if s['attributes']['screenshotDisplayType'] not in HEDEF: api('DELETE',f'v1/appScreenshotSets/{s["id"]}')
        var={s['attributes']['screenshotDisplayType']:s['id'] for s in sets}
        for disp,on in HEDEF.items():
            SID=var.get(disp)
            if not SID:
                r=api('POST','v1/appScreenshotSets',{'data':{'type':'appScreenshotSets','attributes':{'screenshotDisplayType':disp},'relationships':{'appStoreVersionLocalization':{'data':{'type':'appStoreVersionLocalizations','id':l['id']}}}}})
                if not r: continue
                SID=r['data']['id']
            ok(f"{l['attributes']['locale']} {on}: {yukle(SID,sorted(glob.glob(f'store/lh/ekran/{on}-{kod}-*.jpg')))} görsel")
    time.sleep(25); dur={}
    for l in locs:
        for s in api('GET',f'v1/appStoreVersionLocalizations/{l["id"]}/appScreenshotSets?limit=50')['data']:
            for sc in api('GET',f'v1/appScreenshotSets/{s["id"]}/appScreenshots?limit=50')['data']:
                st=(sc['attributes'].get('assetDeliveryState') or {}).get('state'); dur[st]=dur.get(st,0)+1
    out['gorsel_durum']=dur

# inceleme notu
rd=api('GET',f'v1/appStoreVersions/{VID}/appStoreReviewDetail')
at={'notes':M['inceleme_notu'],'demoAccountRequired':False}
if rd and rd.get('data'): r=api('PATCH',f"v1/appStoreReviewDetails/{rd['data']['id']}",{'data':{'type':'appStoreReviewDetails','id':rd['data']['id'],'attributes':at}})
else: r=api('POST','v1/appStoreReviewDetails',{'data':{'type':'appStoreReviewDetails','attributes':dict(at,contactFirstName='Emre',contactLastName='Anduv',contactEmail='emreanduvart@gmail.com'),'relationships':{'appStoreVersion':{'data':{'type':'appStoreVersions','id':VID}}}}})
if r is not None:
    ok('inceleme notu'); a=r['data']['attributes']; out['inceleme_iletisim']={k:bool(a.get(k)) for k in ('contactFirstName','contactLastName','contactPhone','contactEmail')}

# Çin anakarası satıştan çıkar (oyun lisansı ve iki uyum formu gerekir; Kaptan Mecit'te Emre'nin kararı)
av=api('GET',f'v1/apps/{AID}/appAvailabilityV2')
if av and av.get('data'):
    url=f"v2/appAvailabilities/{av['data']['id']}/territoryAvailabilities?limit=200&include=territory"; cin=None
    while url and not cin:
        r=api('GET',url) or {}
        for t in r.get('data',[]):
            if (t.get('relationships',{}).get('territory',{}).get('data') or {}).get('id')=='CHN': cin=t
        nx=(r.get('links') or {}).get('next'); url=nx.split('api.appstoreconnect.apple.com/')[-1] if nx else None
    if cin:
        if cin['attributes'].get('available'):
            if api('PATCH',f"v1/territoryAvailabilities/{cin['id']}",{'data':{'type':'territoryAvailabilities','id':cin['id'],'attributes':{'available':False}}}) is not None: ok('Çin anakarası satıştan çıkarıldı')
        else: ok('Çin anakarası zaten kapalı')
else: out['uygunluk']='appAvailabilityV2 okunamadı'

ps=api('GET',f'v1/appPriceSchedules/{AID}/manualPrices?include=appPricePoint&limit=5')
if ps: out['fiyat']=[x['attributes'].get('customerPrice') for x in ps.get('included',[]) if x['type']=='appPricePoints']
out['son']=[x['attributes']['versionString']+' '+x['attributes']['appStoreState'] for x in api('GET',f'v1/apps/{AID}/appStoreVersions?filter[platform]=IOS&limit=3')['data']]
bitir()
