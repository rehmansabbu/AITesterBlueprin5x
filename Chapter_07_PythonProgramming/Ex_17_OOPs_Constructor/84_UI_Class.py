class Person:

 # Attribute
 name = None
 age = None
 phone = None
 occupation = None

#Parametrized Constructor
 def __init__(self ):

   self.name = input("Enter The Name")
   self.age = input("Enter The Age")
   self.phone = input("Enter The Phone Number")
   self.occupation = input("Enter The Occupation")

 def display_The_Value(self):
   print("Name is " ,self.name , "Age is ", self.age , "Phone number is " , self.phone
         ,"Ocupation is " ,self.occupation)

sabbu = Person()
sabbu.display_The_Value()   
     
   

