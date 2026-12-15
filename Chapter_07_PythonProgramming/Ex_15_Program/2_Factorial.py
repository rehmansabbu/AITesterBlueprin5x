# n = 5

# Fact = 5×4×3×2×1 → 120

n = int(input("Enter the Number"))

fact =1

for i in range(1, n+1):

    fact = int(fact) * i

print(fact)
