
num1 = int(input("Enter First Number"))
num2 = int(input("Enter Second Number"))
num3 = int(input("Enter 3rd Number"))

result = max(num1,num2,num3)
print(result)

# Other way

if num1>=num2 and num1>=3:
    print(num1)

elif num2>=num1 and num2>= num3:
    print(num2)

else:
    print(num3)    