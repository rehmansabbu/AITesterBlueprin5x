class MathOperation:

    @classmethod
    def div(self, a, b):
        return a / b

    @staticmethod
    def sum(a, b):
        return a + b



t = MathOperation()
print(t.div(10, 10))   # Non Static , need to create a object

print(MathOperation.sum(10, 10)) # Static