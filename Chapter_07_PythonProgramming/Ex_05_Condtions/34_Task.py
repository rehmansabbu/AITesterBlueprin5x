#Calculate the letter grade based on a numeric score. 
# A: 90-100, 
# B: 80-89, 
# C: 70-79, 
# D: 60-69, 
# F: below 60.

#user_input = 89
# o/p = B

user_input = int(input("Enter the number under the Range "))

if user_input >=90 and user_input<=100 :
    print("Grade A")

elif user_input >=80 and user_input<=89 :
    print("Grade B")

elif user_input >=70 and user_input<=79 :
    print("Grade C")

elif user_input >=60 and user_input<=69 :
    print("Grade D")

elif user_input >=0 and user_input<=60 :
    print("Grade F")

else:
    print("InValid Number")
