class Calc:
    a = None
    b= None


    def __init__(self):
     print("DC")

    def sum(self , a, b):
      return a + b

    def sub(self,a , b):
      return a - b

    def mul(self , a, b):
      return a * b

    def division(self , a ,b):
      return a / b

a = float(input("Enter the First Digit"))
b = float(input("Enter the 2nd Digit")) 

obj_ref = Calc()

output_sum = obj_ref.sum(a, b)
output_sub = obj_ref.sub(a, b)
output_mul = obj_ref.mul(a, b)
output_division = obj_ref.division(a, b)

print(output_sum , output_sub , output_mul, output_division)

         

  



