#  Rules to identify a Leap Year
# A year is a leap year if:

# 1. It is divisible by 400, OR
# 2. It is divisible by 4 but NOT divisible by 100.

year = int(input("Enter the Year "))

if year % 400 == 0 or year % 4 ==0 and year % 100 !=0 :

    print(f"{year}  is a Leap year !!")

else :
    print(f"{year} is Not a Leap Year !! ")