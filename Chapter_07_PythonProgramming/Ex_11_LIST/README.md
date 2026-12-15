# List in Python

A **list** is an ordered, mutable collection that allows duplicates and can hold
mixed data types in one container.

- **Ordered** — every element has a fixed index position
- **Mutable** — elements can be added, replaced, or removed after creation
- **Duplicates allowed** — the same value may appear more than once

Use a list for a collection you need to edit, such as a shopping basket or a set
of test cases.

## Examples in this folder

| File | What it shows |
|---|---|
| `66_list.py` | Creating lists, `type()`, `len()`, indexing |
| `67_list_fn.py` | Mutating by index, iterating with a `for` loop |
| `68_list_fn.py` | `append()`, `extend()`, `insert()`, `remove()` |
| `69_list_advance.py` | `pop()`, `clear()` |
| `70_list_advance.py` | `index()`, `count()`, `sort()`, `max()`, `min()`, `sum()`, membership |

## Quick reference

```python
my_list = [1, 2, 3.4, True, "sabbu"]
print(len(my_list))      # 5
print(my_list[2])        # 3.4

my_list[0] = "sabbu"     # replace by index (mutable)
my_list.append(6)        # add one item at the end
my_list.extend([7, 8])   # add another list
my_list.insert(2, "QA")  # insert at index 2
my_list.remove("QA")     # remove by value
my_list.pop()            # remove and return the last item
my_list.pop(1)           # remove and return item at index 1
my_list.clear()          # empty the list
```

Common built-ins for searching and ordering:

```python
numbers = [10, 20, 30, 40, 50, 40]
numbers.index(30)         # 2
numbers.count(40)         # 2
numbers.sort()            # ascending, in place
numbers.sort(reverse=True)
max(numbers), min(numbers), sum(numbers)
20 in numbers             # membership check -> True
```

## Run

```bash
python 66_list.py
```

## Notes

- Indexing is zero-based; an out-of-range index raises `IndexError`.
- `sort()` and `append()` change the list in place and return `None`.
- `insert()` adds an item and shifts the rest — it does not replace an existing
  element. Assign by index (`my_list[2] = "Apple"`) to replace.
