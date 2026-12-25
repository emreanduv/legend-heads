# Tüm App Store Connect uygulamalarına "Mr. Anduv! Testçiler" adlı harici TestFlight grubunu kurar,
# testçileri ekler, en son derlemeyi gruba bağlar ve gerekirse Beta incelemesine gönderir.
import os, time, json, sys, jwt, requests
from test_ekibi import ekip, gizle
KEY_ID=os.environ["ASC_KEY_ID"]; ISSUER=os.environ["ASC_ISSUER_ID"]; P8=os.environ["P8"]
GROUP="Mr. Anduv! Testçiler"; GROUP2="Mr. Anduv! Dış Testçiler"; BASE="https://api.appstoreconnect.apple.com"
def tok(): return jwt.encode({"iss":ISSUER,"iat":int(time.time()),"exp":int(time.time())+1100,"aud":"appstoreconnect-v1"},P8,algorithm="ES256",headers={"kid":KEY_ID,"typ":"JWT"})
def api(m,path,body=None,params=None,ok=(200,201,204)):
    for deneme in range(4):   # Apple API bazen bağlantıyı koparır / 5xx döner: birkaç kez dene
        try:
            r=requests.request(m,BASE+path,headers={"Authorization":"Bearer "+tok(),"Content-Type":"application/json"},json=body,params=params,timeout=60)
            if r.status_code<500: break
        except requests.RequestException:
            if deneme==3: raise
        time.sleep(3*(deneme+1))
    if r.status_code not in ok: return None, r
    return (r.json() if r.text else {}), r
def err(r): 
    try: return "; ".join(e.get("detail") or e.get("title","") for e in r.json().get("errors",[]))
    except Exception: return r.text[:200]
# İnceleme iletişim bilgisi: Legend Heads'te girilen App Review bilgilerinden alınır
contact={"contactFirstName":"Emre","contactLastName":"Anduv","contactEmail":"emreanduvart@gmail.com","contactPhone":None,"demoAccountRequired":False}
TESTERS=ekip(lambda p: api("GET",p)[0])[0]
apps,_=api("GET","/v1/apps",params={"limit":200})
for a in apps["data"]:
    v,_=api("GET",f"/v1/apps/{a['id']}/appStoreVersions",params={"limit":5})
    for ver in (v or {}).get("data",[]):
        d,_=api("GET",f"/v1/appStoreVersions/{ver['id']}/appStoreReviewDetail")
        if d and d.get("data") and d["data"]["attributes"].get("contactPhone"):
            contact["contactPhone"]=d["data"]["attributes"]["contactPhone"]; break
    if contact["contactPhone"]: break
print("Uygulamalar:",[x["attributes"]["name"] for x in apps["data"]])
summary=[]
for a in apps["data"]:
    aid=a["id"]; name=a["attributes"]["name"]; line=[name]
    # beta bilgileri (harici test için zorunlu)
    loc,_=api("GET",f"/v1/apps/{aid}/betaAppLocalizations")
    if not loc["data"]:
        _,r=api("POST","/v1/betaAppLocalizations",{"data":{"type":"betaAppLocalizations","attributes":{"locale":a["attributes"].get("primaryLocale","tr"),"feedbackEmail":"emreanduvart@gmail.com","description":f"{name} - Bir Mr. Anduv! yapımıdır. Test sürümü."},"relationships":{"app":{"data":{"type":"apps","id":aid}}}}})
        line.append("beta-bilgi:"+("ok" if r.status_code<300 else err(r)))
    if contact["contactPhone"]:
        _,r=api("PATCH",f"/v1/betaAppReviewDetails/{aid}",{"data":{"type":"betaAppReviewDetails","id":aid,"attributes":contact}})
        if r.status_code>=300: line.append("inceleme-bilgi:"+err(r))
    # grup
    gs,_=api("GET",f"/v1/apps/{aid}/betaGroups",params={"limit":200})
    # yalnız HARİCİ grup: dahili gruplara ekipte olmayan e-postalar eklenemez
    ext_groups=[x for x in gs["data"] if not x["attributes"].get("isInternalGroup")]
    g=next((x for x in ext_groups if x["attributes"]["name"]==GROUP),None) or next((x for x in ext_groups if x["attributes"]["name"]==GROUP2),None)
    if not g:
        gname=GROUP2 if any(x["attributes"]["name"]==GROUP for x in gs["data"]) else GROUP
        j,r=api("POST","/v1/betaGroups",{"data":{"type":"betaGroups","attributes":{"name":gname},"relationships":{"app":{"data":{"type":"apps","id":aid}}}}})
        line.append(f"harici-grup-kuruldu:{gname}" if j else "")
        if not j: summary.append(line+["grup:"+err(r)]); continue
        g=j["data"]
    gid=g["id"]
    # testçiler
    for sira,e in enumerate(TESTERS,1):
        _,r=api("POST","/v1/betaTesters",{"data":{"type":"betaTesters","attributes":{"email":e},"relationships":{"betaGroups":{"data":[{"type":"betaGroups","id":gid}]}}}})
        if r.status_code>=300:
            ex,_=api("GET","/v1/betaTesters",params={"filter[email]":e,"filter[apps]":aid})
            ex2,_=api("GET",f"/v1/betaGroups/{gid}/betaTesters",params={"limit":200})
            if ex2 and any(t["attributes"].get("email","").lower()==e.lower() for t in ex2["data"]):
                line.append(f"testçi{sira}:zaten-grupta"); continue
            if ex and ex["data"]:
                _,r2=api("POST",f"/v1/betaGroups/{gid}/relationships/betaTesters",{"data":[{"type":"betaTesters","id":ex["data"][0]["id"]}]})
                line.append(f"testçi{sira}:"+("ok" if r2.status_code<300 else "HATA "+err(r)+" / "+err(r2)))
            else: line.append(f"testçi{sira}:HATA "+err(r))
        else: line.append(f"testçi{sira}:ok")
    # en son derleme
    son,_=api("GET","/v1/builds",params={"filter[app]":aid,"sort":"-uploadedDate","limit":1})
    if son and son["data"]:
        sa=son["data"][0]["attributes"]
        if sa.get("processingState")!="VALID": line.append(f"son yüklenen {sa.get('version')}:{sa.get('processingState')}")
    b,_=api("GET","/v1/builds",params={"filter[app]":aid,"sort":"-uploadedDate","limit":1,"filter[processingState]":"VALID"})
    if not b or not b["data"]: summary.append(line+["derleme yok"]); continue
    bid=b["data"][0]["id"]; bv=b["data"][0]["attributes"]["version"]
    if b["data"][0]["attributes"].get("usesNonExemptEncryption") is None:
        api("PATCH",f"/v1/builds/{bid}",{"data":{"type":"builds","id":bid,"attributes":{"usesNonExemptEncryption":False}}})
    _,r=api("POST",f"/v1/betaGroups/{gid}/relationships/builds",{"data":[{"type":"builds","id":bid}]})
    line.append(f"build {bv}:"+("bağlandı" if r.status_code<300 else err(r)))
    st,_=api("GET",f"/v1/builds/{bid}/buildBetaDetail")
    ext=st["data"]["attributes"].get("externalBuildState") if st else "?"
    if ext in ("READY_FOR_BETA_SUBMISSION",):
        _,r=api("POST","/v1/betaAppReviewSubmissions",{"data":{"type":"betaAppReviewSubmissions","relationships":{"build":{"data":{"type":"builds","id":bid}}}}})
        line.append("beta-inceleme:"+("gönderildi" if r.status_code<300 else err(r)))
    else: line.append("durum:"+str(ext))
    summary.append(line)
print("\n=== ÖZET ===")
for l in summary: print(gizle(" | ".join(l)))
print("telefon bulundu:", bool(contact["contactPhone"]))
