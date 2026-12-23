
# Abstraction
# - Abstraction in Python is a fundamental concept in object-oriented programming.
# - focuses on hiding complex implementation details, while exposing only the essential features of an object.
# To create an abstract class in Python, you need to:

# 1. Import the `ABC` class and the `abstractmethod` decorator from the `abc`  module.
# 2. Define a class that inherits from `ABC` .
# 3. Use the `@abstractmethod`  decorator to define abstract methods





from abc import ABC, abstractmethod

class Father(ABC):

    def __init__(self, name):
        self.name = name


    def loan(self):
        pass

class Amit(Father):

    def loan(self):
        print("Giving the 50K loan")

amit = Amit("AMIT SHARMA")
amit.loan()