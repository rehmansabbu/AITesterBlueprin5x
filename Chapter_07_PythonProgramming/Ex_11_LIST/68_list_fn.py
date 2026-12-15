
my_list = [1,2,3]

print("Element index 0" , my_list[0])
print("Element index 1" , my_list[1])
print("Element index 2" , my_list[2])

# append() :  append the object and add the new index at end of the list

my_list.append(4)

print(my_list)

my_list.append(5)

print(my_list)

# extend() - Add a New List

my_list.extend([6,7,8,9])
print(my_list)

# insert() : we can replace the old value 

my_list.insert(2,"rehman")

print(my_list)

my_list.insert(4,"sabbu")

print(my_list)

my_list[2]="Apple"

print(my_list)

my_list.remove("Apple")
print(my_list)