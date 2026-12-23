class GrandFather:

  def oldHome(self):
   print("Old Home")

class Father(GrandFather):
  def personal_Home(self):
    print("Father Home")

class child(Father):
  def childHome(self):
    self.oldHome()
    self.personal_Home()
    print("Child Home")      


obj_ref_child = child()
obj_ref_child.childHome()






