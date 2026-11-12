# App Store Connect'te yayında olmayan uygulamaların mağaza adını değiştirir (bütün dillerde).
# Kullanım (Actions): ADLAR="com.anduv.nutukakisi=Nutuk Salonu;com.anduv.firsatakisi=Fırsat Vitrini"
import os,time,jwt,requests
KEY_ID=os.environ["ASC_KEY_ID"]; ISSUER=os.environ["ASC_ISSUER_ID"]; P8=os.environ["P8"]; BASE="https://api.appstoreconnect.apple.com"
def tok(): return jwt.encode({"iss":ISSUER,"iat":int(time.time()),"exp":int(time.time())+1100,"aud":"appstoreconnect-v1"},P8,algorithm="ES256",headers={"kid":KEY_ID,"typ":"JWT"})
def api(m,p,body=None,params=None):
    r=requests.request(m,BASE+p,headers={"Authorization":"Bearer "+tok(),"Content-Type":"application/json"},json=body,params=params,timeout=60)
    return (r.json() if r.text else {}), r
def err(r):
    try: return "; ".join(e.get("detail") or e.get("title","") for e in r.json().get("errors",[]))
    except Exception: return r.text[:200]
for parca in os.environ["ADLAR"].split(";"):
    bid,ad=[x.strip() for x in parca.split("=",1)]
    a,_=api("GET","/v1/apps",params={"filter[bundleId]":bid})
    if not a.get("data"): print(f"{bid}: uygulama bulunamadı"); continue
    app=a["data"][0]; print(f"{bid}: şimdiki ad '{app['attributes']['name']}'")
    infos,_=api("GET",f"/v1/apps/{app['id']}/appInfos")
    for inf in infos.get("data",[]):
        st=inf["attributes"].get("appStoreState") or inf["attributes"].get("state")
        locs,_=api("GET",f"/v1/appInfos/{inf['id']}/appInfoLocalizations")
        for l in locs.get("data",[]):
            if l["attributes"].get("name")==ad: print(f"  {l['attributes']['locale']} ({st}): zaten '{ad}'"); continue
            _,r=api("PATCH",f"/v1/appInfoLocalizations/{l['id']}",{"data":{"type":"appInfoLocalizations","id":l["id"],"attributes":{"name":ad}}})
            print(f"  {l['attributes']['locale']} ({st}): '{l['attributes'].get('name')}' → '{ad}' : " + ("tamam" if r.status_code<300 else "OLMADI "+err(r)))
