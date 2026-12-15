
## SET()
# a Set is an **unordered collection of data types that is iterable,
#  mutable and has no duplicate elements.**

#- It does **not allow duplicates** and is mainly used for membership testing,
#  removing duplicates, and mathematical set operations.

list_unique_item = {1,2,2,3,4,4,5,5,6}

print(list_unique_item)

list_item = [2.5,2,3,4,1,1,4]
set1 = set(list_item)
print(set1)


# ***************************************************************

t = ("sabbu" , "rehman" , "sabbu")   # tuple

s= set(t)
print(s)


empty = set()
print(type(empty))

