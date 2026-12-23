# One father Multiple children


class BaseTest :
   def setUp(self):
      print("Setup the Env")


class LoginTest(BaseTest):
   def run(self):
      print("Run the login test")


class SignUpTest(BaseTest):
   def run(self):
      print("Run the SignUp Test")

t1 = LoginTest()
t1.setUp()
t1.run()

t2 = SignUpTest()
t2.setUp()
t2.run()


