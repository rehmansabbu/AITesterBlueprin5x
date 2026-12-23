
# Inheritance lets a class (child/subclass), reuse attributes and methods 
# of another class (parent/base). It promotes  code reuse, organization , 
# and models real-world relationships.

class BaseTest :
   def speak(self):
      print("Speaking ...")


class child(BaseTest):
   def run(self):
      self.speak()
      print("running")
      

obj_ref_child = child()

obj_ref_child.run()




