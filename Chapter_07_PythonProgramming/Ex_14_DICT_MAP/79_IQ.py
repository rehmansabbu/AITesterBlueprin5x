

# Freqency of character in String
# Write a program to count the frequency
# of each character in given string


String = "Automation"

char_count = {}

for char in String :

    char_count[char] = char_count.get(char,0)+1

print(char_count)