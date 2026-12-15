# Find and print the maximum element in an array of integers.

# Example 1
# Input  - 10 5 8 3
# Output  - 10

list = [10, 5, 8, 3, 20]

largest = max(list)
print(largest)

# Other Way 

array = [10,40,20,5,30]

maximum = array[0]

for i in range(len(array)):

    
    if array[i] > maximum :

        maximum = array[i]
        
print("Max value is ", maximum)

