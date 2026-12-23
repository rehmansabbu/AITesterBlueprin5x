
# Static Method, Variables
# What are Static (Class) Variables?
# Static (also called **class**) variables are **shared by all objects** of a class.
# They belong to the **class itself**, not to any particular object instance.

global_var = 10

class AITB:
    courseName = "AITB5x"  # Class variable shared by the students

    def __init__(self, name):  # name is a parameter
        l = 10  # Local variable
        self.name = name  # Instance variable for this student

    def display(self):
        print("Hi,", self.name, "you are in ", AITB.courseName)


s1 = AITB("Amit")
s2 = AITB("Lucky")

s1.display()
s2.display()