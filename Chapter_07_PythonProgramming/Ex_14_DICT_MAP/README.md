# Dictionary in Python

A **dictionary** is a mutable, indexed collection of **key–value pairs**, defined
with curly braces `{}`.

- **Key–value pairs** — every value is looked up by its key
- **Mutable** — values can be added or updated
- **Unique keys** — a key can appear only once
- **Order-independent equality** — two dicts with the same pairs are equal even if
  built in a different order
- Closely resembles JSON, which makes it the main structure for API automation

## Examples in this folder

| File | What it shows |
|---|---|
| `75_dict.py` | Creating a dict, reading and updating values, mutability |
| `76_IQ.py` | Reading keys and reassigning a value |
| `77_IQ.py` | A list of dicts — indexing into nested records |
| `78_IQ.py` | Equality ignores insertion order |
| `79_IQ.py` | Counting character frequency in a string |

## Quick reference

```python
my_dict_py = {
    "name": "sabbu",
    "age": 35,
    "role": "Senior QA Engineer",
    "Experience": 9,
}

print(my_dict_py["age"])        # 35
my_dict_py["role"] = "Manual Tester"   # mutable

# Alternate constructor form
student_info2 = dict(name="Pramod", age=67, address="KA")
```

A list of dicts — the shape of most API response payloads:

```python
student_list = [student_info1, student_info2]
print(student_list[0]["name"])
```

Counting frequency with `.get()`:

```python
string = "Automation"
char_count = {}
for char in string:
    char_count[char] = char_count.get(char, 0) + 1
print(char_count)   # {'A': 1, 'u': 1, 't': 2, 'o': 2, 'm': 1, 'a': 1, 'i': 1, 'n': 1}
```

## Run

```bash
python 75_dict.py
```

## Notes

- Accessing a missing key raises `KeyError`; use `dict.get(key, default)` for a
  safe lookup.
- Keys must be hashable (strings, numbers, tuples) — lists cannot be keys.
- Keys are case-sensitive: `"Experience"` and `"experience"` are different keys.
