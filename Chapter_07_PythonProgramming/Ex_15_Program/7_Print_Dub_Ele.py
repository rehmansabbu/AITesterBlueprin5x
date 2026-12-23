# Find and print all duplicate elements in an array.

# Example 1
# Input 1 2 3 4 5
# Output No duplicates found , All elements are unique

# Example 2 Input  1 2 3 2 4 1
# Output 2  1

arr = [1,2,1,3,2,1,4,5,4,4]

freq = {}

for i in arr:

    if i in freq :

        freq[i] = freq[i] + 1
    else:
        freq[i] =1

dublicate = False

for key,value in freq.items():
    if value>1 :
     print(key)
     dublicate = True

if dublicate == False:
   print("No dublicate number found !!")


        




