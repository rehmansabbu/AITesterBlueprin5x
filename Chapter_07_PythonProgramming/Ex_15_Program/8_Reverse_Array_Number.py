# Print the elements of an array in reverse order.

# Example 1  Input  10 20 30
# Output  30 20 10

# Example 2  Input   1 2 3 4 5
# Output  5 4 3 2 1


arr = [1,2,3,4,5]

i = len(arr) -1

while i >=0 :
    print(arr[i] , end= " ")
    i = i-1