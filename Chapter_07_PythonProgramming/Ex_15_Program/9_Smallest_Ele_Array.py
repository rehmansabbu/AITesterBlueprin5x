
# Find and print the smallest element in an array of integers.

# Example 1  Input  5 3 8 1 9
# Output 1  The smallest number in the array is 1
# Example 2  Input  12 34 10 1
# Output  1


arr = [3,2,5,6,4]

smallest = arr[0]

for i in range(len(arr)) :

    if arr[i] < smallest :
        smallest = arr[i]

print("The Smallest number is  ", smallest)        