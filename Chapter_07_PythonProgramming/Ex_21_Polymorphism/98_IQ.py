class MathClass:

  def add(self , a, b):
    return a+b
  
  def add(self, a,b,c=10):
    return a+b+c


t1 = MathClass()
print(t1.add(5,10,3))

