import os
import tempfile
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

temp = tempfile.TemporaryDirectory()
with patch.dict(os.environ, ROOMLY_DB=temp.name+"/test.sqlite3", ROOMLY_ENV="development",
                     ROOMLY_HOSTS="testserver", ROOMLY_SECURE_COOKIE="0",
                     ROOMLY_AUTH_PER_MINUTE="10", ROOMLY_API_PER_MINUTE="180"):
    from backend import server

@patch.dict(os.environ, ROOMLY_OTP_SECRET="t"*32)
class Workflow(unittest.TestCase):
    def setUp(self):
        server.limiter = server.RateLimiter()
        self.mail = self.enterContext(patch.object(server.otp, "send"))

    def test_password_reset(self):
        c = TestClient(server.app, headers={"x-roomly":"1"})
        data = dict(email="reset@example.org", password="original-pass")
        def post(action, **fields):
            return c.post("/api/auth/"+action, json={**data, **fields})
        self.assertEqual(post("signup").status_code, 422)
        self.assertEqual(post("code", purpose="signup").status_code, 200)
        code = self.mail.call_args.args[2]
        self.assertEqual(post("reset", code=code).status_code, 400)
        self.assertEqual(post("signup", code=code).status_code, 200)
        self.assertEqual(post("signup", code=code).status_code, 400)
        self.assertEqual(post("code", purpose="reset").status_code, 200)
        reset = self.mail.call_args.args[2]
        self.assertEqual(post("reset", code=reset, password="changed-pass").status_code, 200)
        self.assertEqual(c.get("/api/state").status_code, 401)
        self.assertEqual(post("reset", code=reset).status_code, 400)
        self.assertEqual(post("login").status_code, 401)
        self.assertEqual(post("login", password="changed-pass").status_code, 200)
        self.assertEqual(self.mail.call_count, 2)

    def test_attempt_limit(self):
        c = TestClient(server.app, headers={"x-roomly":"1"})
        email = "limit@example.org"
        def issue():
            return c.post("/api/auth/code", json=dict(email=email,purpose="signup"))
        self.assertEqual(issue().status_code, 200)
        self.assertEqual(issue().status_code, 429)
        code = self.mail.call_args.args[2]
        wrong = "111111" if code != "111111" else "222222"
        for value in [wrong]*5+[code]:
            result = c.post("/api/auth/signup", json=dict(email=email,password="testing-pass",code=value))
            self.assertEqual(result.status_code, 400)

    def test_expiry_and_resend(self):
        email = "expiry@example.org"
        with patch.object(server.otp.secrets, "randbelow", side_effect=[1,2]):
            server.otp.issue(server.database, email, "signup")
            with server.database(True) as db:
                db.execute("UPDATE email_codes SET issued=issued-61 WHERE email=?", (email,))
            server.otp.issue(server.database, email, "signup")
        with server.database(True) as db:
            self.assertFalse(server.otp.consume(db,email,"signup","000001"))
            db.execute("UPDATE email_codes SET issued=issued-301 WHERE email=?", (email,))
            self.assertFalse(server.otp.consume(db,email,"signup","000002"))


    def test_cities(self):
        c=TestClient(server.app)
        directory=c.get("/api/locations").json()
        self.assertEqual(len(directory),36)
        self.assertTrue(all(directory.values()))
        for region,city in [("Ladakh","Leh"),("Karnataka","Bengaluru"),("Maharashtra","Mumbai"),("Telangana","Hyderabad"),("Goa","Panaji")]:
            self.assertIn(city,directory[region])
        self.assertFalse(c.get("/api/areas?region=Karnataka&city=Mumbai&pin=400053").json())
        self.assertTrue(c.get("/api/areas?region=Maharashtra&city=Mumbai&pin=400053").json())
        for city in ["Mumbai","Kolkata","Chennai","Hyderabad","Guwahati","Lucknow","Leh","Delhi","Kochi","Jaipur"]:
            self.assertTrue(c.get("/api/areas",params={"city":city}).json(),city)
        self.assertEqual(c.get("/api/city-name?q=bangalore").json(),"Bengaluru")
        self.assertEqual(c.get("/api/city-name?q=Bombay").json(),"Mumbai")
        self.assertTrue(c.get("/api/areas?city=Mumbai&pin=400053").json())

    def test_privacy(self):
        def client(name):
            c=TestClient(server.app,headers={"x-roomly":"1"})
            email=name+"@example.com"
            server.otp.issue(server.database,email,"signup")
            r=c.post("/api/auth/signup",json=dict(email=email,password="testing-only-123",code=self.mail.call_args.args[2]))
            self.assertEqual(r.status_code,200,r.text)
            self.assertEqual(c.get("/api/state").json()["people"],[])
            self.assertEqual(c.post("/api/action/save",json={"peer":1}).status_code,403)
            profile=dict(name=name,area="Pune",bio="Early riser",ask="Quiet hours?",smoking="Non-smoker",
                         tidy=4,diet="Vegan",palette=1,pref=dict(city="Pune",min=5000,max=10000,
                         sleep="Flexible",smoke="Smoke-free",clean="Balanced",room="Private room"))
            self.assertEqual(c.post("/api/profile",json=profile).status_code,200)
            return c,r.json()["id"]

        a,x=client("one")
        b,y=client("two")
        stranger,z=client("three")
        def state(c):
            return c.get("/api/state").json()
        def act(c,k,peer,value="",code=200):
            response=c.post("/api/action/"+k,json=dict(peer=peer,value=value))
            self.assertEqual(response.status_code,code,response.text)
        def change(client, **kwargs):
            profile=state(client)["profile"]
            profile.update(kwargs)
            return client.post("/api/profile",json=profile).status_code
        self.assertEqual(change(a,preferred_gender="invalid"),422)
        self.assertEqual(change(b,gender="Woman",preferred_gender="Man"),200)
        self.assertEqual(change(a,gender="Man",preferred_gender="Woman",weights={"gender":5}),200)
        peer=state(a)["people"][0]
        self.assertEqual(peer["gender"],"Woman")
        self.assertNotIn("preferred_gender",peer)
        self.assertEqual(peer["score"],100)
        self.assertLess(state(a)["people"][1]["score"],100)
        self.assertEqual(change(a,weights={"gender":0}),200)
        self.assertEqual(state(a)["people"][1]["score"],100)
        self.assertEqual(change(a,preferred_gender="",weights={}),200)
        base=state(a)["profile"]["pref"]
        for city in ("Chennai","Mumbai","Guwahati","हैदराबाद","Pune"):
            self.assertEqual(change(a,pref={**base,"city":city,"region":""}),200)
            self.assertEqual(state(a)["profile"]["pref"]["city"],city)
        self.assertEqual(change(a,name="First Last"),422)
        self.assertEqual(change(a,bio="find me @username"),422)
        self.assertEqual(change(a,latitude=12.96),422)
        self.assertEqual(change(a,latitude=12.96,longitude=77.6,start="22:00",end="06:00",profession="Technology"),200)
        self.assertEqual(change(b,latitude=12.98,longitude=77.6,start="23:00",end="07:00",profession="Healthcare"),200)
        self.assertEqual(change(stranger,latitude=12.97,longitude=77.6),200)
        far,near=state(a)["people"]
        self.assertEqual((near["nearbyRank"],far["nearbyRank"]),(0,1))
        self.assertEqual(far["band"],3)
        self.assertEqual(far["overlap"],88)
        self.assertTrue(set(far).isdisjoint({"latitude","longitude","weights","email"}))
        self.assertEqual(change(stranger,latitude=None,longitude=None),200)
        self.assertIsNone(state(a)["people"][1]["band"])
        self.assertEqual(change(a,weights={"profession":5}),200)
        self.assertLess(state(a)["people"][0]["score"],far["score"])
        with server.database(True) as db:
            db.execute("UPDATE users SET profile=json_set(profile,'$.name','Mira Lastname') WHERE id=?",(y,))
        self.assertEqual(state(a)["people"][0]["name"],"Mira")
        self.assertNotIn("Lastname",str(state(a)))
        act(a,"save",y)
        self.assertEqual(state(b)["saved"],[])
        act(b,"visible",0,"false")
        self.assertEqual(state(a)["saved"],[])
        act(a,"request",y,code=403)
        act(b,"visible",0,"true")
        act(a,"request",y)
        act(a,"accept",y,code=409)
        act(a,"message",y,"hello",409)
        act(b,"decline",x)
        self.assertFalse(state(a)["sent"])
        act(b,"undo-decline",x)
        act(b,"accept",x)
        act(a,"message",y,"hello")
        self.assertEqual(state(b)["messages"][str(x)][0]["text"],"hello")
        self.assertFalse(state(stranger)["messages"])
        act(b,"report",x,"Unwanted contact")
        act(b,"block",x)
        act(a,"message",y,"hello",403)
        self.assertFalse(state(a)["messages"])
        self.assertFalse(state(b)["connected"])
        act(b,"unblock",x)
        act(a,"request",y)
        act(a,"withdraw",y)
        self.assertFalse(state(b)["requests"])
        self.assertEqual(a.get("/roomly.sqlite3").status_code,404)
        a.post("/api/logout")
        self.assertEqual(a.get("/api/state").status_code,401)
