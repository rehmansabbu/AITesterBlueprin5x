
class Cat :

    name = None
    breed = None
    color = None
    weight = None
    height = None

    def bark(self):    # default parameter Self keyword i will use
                        # Self is basically used to access the attribute or its work
                        # like a key
        print("Barking")
        print(self.name)


    def talk(self):
        print("Talking")
ref_cat = Cat()




