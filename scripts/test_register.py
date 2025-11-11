import urllib.request, json, sys
url='http://127.0.0.1:5000/api/auth/register'
data=json.dumps({'username':'testsdk_user','password':'testpass'}).encode('utf-8')
req=urllib.request.Request(url,data=data,headers={'Content-Type':'application/json'})
try:
    resp=urllib.request.urlopen(req,timeout=5)
    print(resp.status)
    print(resp.read().decode())
except Exception as e:
    print('EXC',repr(e))
    try:
        body = e.read().decode()
        print('ERR_BODY', body)
    except Exception:
        pass
    sys.exit(1)
