# Write a program that takes three sides of a triangle and classifies it as Equilateral, Isosceles, 
# or Scalene.

# Input1
# 10 10 15 Output1 Isosceles

# Input2
# 5 5 5  Output2 Equilateral

# Input 3 - 10,15,20 Scalene

a = int(input("Enter the First Number"))
b = int(input("Enter the Second Number"))
c = int(input("Enter the Third Number"))

if a == b == c :
    print("Equilateral")

elif a ==b or b == c or c==a :

    print("Isosceles")

else :
    print("Scalene")


