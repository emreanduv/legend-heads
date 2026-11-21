# Eşitleme (G76): uygulama kimliklerine (App ID) iCloud yeteneğini açar; anahtar-değer deposu için yeterli.
# Kullanım (Actions): KIMLIKLER="com.anduv.malazgirt,com.anduv.kurtyolu"
import os,time,jwt,requests
KEY_ID=os.environ["ASC_KEY_ID"]; ISSUER=os.environ["ASC_ISSUER_ID"]; P8=os.environ["P8"]; BASE="https://api.appstoreconnect.apple.com"
def tok(): return jwt.encode({"iss":ISSUER,"iat":int(time.time()),"exp":int(time.time())+1100,"aud":"appstoreconnect-v1"},P8,algorithm="ES256",headers={"kid":KEY_ID,"typ":"JWT"})
def api(m,p,body=None,params=None):
    r=requests.request(m,BASE+p,headers={"Authorization":"Bearer "+tok(),"Content-Type":"application/json"},json=body,params=params,timeout=60)
    return (r.json() if r.text else {}), r
def err(r):
    try: return "; ".join(e.get("detail") or e.get("title","") for e in r.json().get("errors",[]))
    except Exception: return r.text[:300]
for bid in [x.strip() for x in os.environ["KIMLIKLER"].replace(";",",").split(",") if x.strip()]:
    d,_=api("GET","/v1/bundleIds",params={"filter[identifier]":bid,"limit":5})
    hit=[x for x in d.get("data",[]) if x["attributes"]["identifier"]==bid]
    if not hit: print(f"{bid}: uygulama kimliği bulunamadı"); continue
    b=hit[0]; caps,_=api("GET",f"/v1/bundleIds/{b['id']}/bundleIdCapabilities")
    var=[c["attributes"].get("capabilityType") for c in caps.get("data",[])]
    if "ICLOUD" in var: print(f"{bid}: iCloud zaten açık"); continue
    body={"data":{"type":"bundleIdCapabilities","attributes":{"capabilityType":"ICLOUD","settings":[{"key":"ICLOUD_VERSION","options":[{"key":"XCODE_6"}]}]},
          "relationships":{"bundleId":{"data":{"type":"bundleIds","id":b["id"]}}}}}
    _,r=api("POST","/v1/bundleIdCapabilities",body)
    print(f"{bid}: iCloud " + ("açıldı" if r.status_code<300 else f"AÇILAMADI ({r.status_code}) {err(r)}"))
