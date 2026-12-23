
#  Constructor 

# - __init__()-> method,  it does not have the same name as the class name. 
# -  it will be invoked whenever an object is created. 




class Iphone :
    model = None

                # Default Constructor
    def __init__(self):  # Its a constructor
        print("I will be called when object is created")

    def talk(self):
        print("Talking")
       # print(self.model)


obj_ref_phone = Iphone()
obj_ref_phone.talk()        

