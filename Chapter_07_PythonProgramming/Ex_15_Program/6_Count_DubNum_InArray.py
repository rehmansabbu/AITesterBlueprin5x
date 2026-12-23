#  Find and print the frequency of each element in an array.

# Example   5 5 3 3
# Output 5 appears 2 times
#        3 appears 2 times


# arr = [1,2,5,5,3,2,3]

# for i in arr :

#  print(i ,"appears" , arr.count(i) , "times")

 # Other way without count



arrList = [10,20,30,20,40,10,10]

freq = {}

for i in arrList :
  if i in freq :
   freq[i] = freq[i] +1

  else:
   freq[i] =1

for key,value in freq.items() :
    print(key , "appears" , value , "times")


