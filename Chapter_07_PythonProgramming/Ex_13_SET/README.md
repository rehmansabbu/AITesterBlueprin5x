# Set in Python

A **set** is an unordered, iterable, and mutable collection with **no duplicate
elements**.

- **Unordered** — no index positions, so no indexing or slicing
- **Mutable** — items can be added or removed
- **No duplicates** — adding the same value twice keeps only one
- Mainly used for membership testing, removing duplicates, and set math

## Examples in this folder

| File | What it shows |
|---|---|
| `73_set.py` | Duplicate removal, `set()` conversion from list/tuple, empty set |
| `74_IQ_set_fun.py` | `len()`, iteration, `add()` with duplicates |

## Quick reference

```python
list_unique_item = {1, 2, 2, 3, 4, 4, 5, 5, 6}
print(list_unique_item)   # {1, 2, 3, 4, 5, 6}

list_item = [2.5, 2, 3, 4, 1, 1, 4]
set1 = set(list_item)     # dedupe a list
print(set1)

s = set(("sabbu", "rehman", "sabbu"))   # dedupe a tuple
print(s)

empty = set()             # {} alone would create an empty dict
print(type(empty))        # <class 'set'>

set1.add("sabbu")         # duplicates are silently ignored
```

## Run

```bash
python 73_set.py
```

## Notes

- Use `set()` — not `{}` — to create an empty set; `{}` is an empty dictionary.
- Because sets are unordered, the printed order is not guaranteed.
- For membership checks (`x in s`) a set is much faster than a list.
