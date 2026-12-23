
class Dog:

    # Attribute
     name = None
     breed = None
     height = None
     weight = None
     color = None


     # Parametrized Constructor
     def __init__(self , nameGiven , breedGiven):
          
          print("Parametrized Constructor")
          self.name = nameGiven
          self.breed = breedGiven

     # Bahaviour or Function
     def bark(self):
          print("Dog is Barking ", self.name)

     def talk(self):
          print("Dog is Talking ", self.breed)


obj_ref_dog = Dog("Moti", "Mastii")
obj_ref_dog.bark()

obj_ref_dog1 = Dog("Kallu" , "Jerman")
obj_ref_dog1.bark()





          













   
    




