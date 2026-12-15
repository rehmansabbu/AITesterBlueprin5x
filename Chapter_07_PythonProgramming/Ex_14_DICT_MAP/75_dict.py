
# Dict 
# - Key and Value Pair. 
# - A dictionary is an unordered, mutable, and indexed collection of key-value pairs in Python.
# - It is defined using curly braces {}.
# - Where it will be used - API Automation( JSON -,. Dict)
#  - dictionary look like a very similar to JSON and for API Automation
# ```
# my_dict = {
#     "name": "Aman",
#     "age": 34,
#     "role": "SDET",
#     "experience": 3
# }
# ```
# ```
# student_infor2 = dict(name="Pramod", age=67, address="KA")
# ```


my_dict_py = {

  "name" : "sabbu",
   "age" : 35 ,
   "role" : "Senior QA Engineer",
   "Experience" : 9

}

print(my_dict_py)
print(my_dict_py["age"])
print(my_dict_py["role"])

# Its a Mutable in Nature

my_dict_py["role"] = "Manual Tester"
print(my_dict_py)















