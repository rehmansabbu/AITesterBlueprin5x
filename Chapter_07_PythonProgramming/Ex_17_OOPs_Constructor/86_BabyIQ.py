class Baby:
  name = None

  def __init__(self , givenName):
    self.name = givenName

  def printName(self):
    print(self.name)


obj_ref_baby = Baby("Sazin Rahman")
obj_ref_baby.printName()

obj_ref_baby1 = Baby("Zaufishan Rahman")
obj_ref_baby1.printName()

    






