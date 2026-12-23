# OOPs Basics — Class and Object in Python

Object-Oriented Programming (OOP) bundles **attributes** (data) and **behaviours**
(methods) into a **class**. An **object** is an instance of that class.

- **Class** — a blueprint that defines attributes and methods
- **Object** — a real instance created from the class (`Person()`)
- **Reference** — the variable that points to the object (`obj_ref_sabbu`)
- **`self`** — refers to the current object, used inside methods to access its
  attributes

## Examples in this folder

| File | What it shows |
|---|---|
| `80_OOPs.py` | A `Person` class with attributes and behaviours, creating an object |
| `81_Cat.py` | A `Cat` class using `self` inside its methods |

## Quick reference

```python
class Person:
    # Attribute
    name = None
    id = None
    age = None
    color = None
    address = None

    # Behaviour
    def running():
        print("Ruuning")

    def speak():
        print("Speaking")

    def eat():
        print("Eating")

obj_ref_sabbu = Person()
# obj_ref_sabbu - This is a reference
# Person() - This is the real object
```

Using `self` to access object attributes:

```python
class Cat:
    name = None

    def bark(self):
        print("Barking")
        print(self.name)
```

## Run

```bash
python 80_OOPs.py
```

## Notes

- `Person()` creates the object; `obj_ref_sabbu = Person()` stores a reference to it.
- Methods declared without `self` (as in `80_OOPs.py`) are accepted in Python,
  but calling them on an instance requires `self` (or `@staticmethod`) — see `81_Cat.py`.
- A class is only a blueprint; nothing executes until an object is created and a
  method is called.
