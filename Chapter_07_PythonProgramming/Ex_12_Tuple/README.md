# Tuple in Python

A **tuple** is an ordered, **immutable** collection that allows duplicates.

- **Ordered** — elements have a fixed position
- **Immutable** — cannot be changed after creation
- **Duplicates allowed**
- Mixed data types are allowed

Use a tuple for a fixed group of values, such as a set of API endpoints or
coordinates, that must not be modified.

## Example in this folder

| File | What it shows |
|---|---|
| `71_Tuple.py` | Creating tuples, mixed types, single-element tuple |
| `72_convert_List_Tuple` | Converting a list to a tuple and back |

## Quick reference

```python
my_tuple = (3, 4, 5, 6)
print(my_tuple)          # (3, 4, 5, 6)

info = (3, "sabbu", 5.55, True)   # mixed data types are allowed
print(info)

single = (56,)           # trailing comma is required for a 1-item tuple
print(single)
```

Converting between the two types:

```python
my_list = [4, 5, 6]
my_tuple = tuple(my_list)   # list -> tuple
print(my_tuple)             # (4, 5, 6)
print(list(my_tuple))       # tuple -> list
```

## Tuple vs. list

| | List | Tuple |
|---|---|---|
| Syntax | `[1, 2, 3]` | `(1, 2, 3)` |
| Mutable | Yes | No |
| Duplicates | Yes | Yes |
| Use when | Data changes | Data is fixed |

## Run

```bash
python 71_Tuple.py
```

## Notes

Item assignment raises `TypeError: 'tuple' object does not support item assignment`:

```python
my_tuple[0] = 1   # TypeError
```

`(56)` is just the number `56` in brackets — a single-element tuple needs the
trailing comma: `(56,)`.
