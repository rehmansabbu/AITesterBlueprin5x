# Instance Variables in Python

A variable's **scope** decides where it is visible: a **global variable** is
defined outside any class, a **class/instance variable** belongs to a class, and a
**local variable** lives inside a method.

- **Global variable** — defined at module level, visible everywhere
- **Class/instance variable** — defined in the class body / on `self`
- **Local variable** — defined inside a method, dies when the method returns
- Access class/instance attributes through `self`

## Examples in this folder

| File | What it shows |
|---|---|
| `87_IV.py` | A global variable (`a`), a class-level variable (`b`), and a local variable (`l`) |

## Quick reference

```python
a = 10      # Global Variable

class Person:
    b = 11  # Class / instance variable

    def print_info(self):
        l = 15   # Local Variable
        print(self.b)

    def talk(self):
        print(self.b)
```

## Run

```bash
python 87_IV.py
```

## Notes

- `l` exists only inside `print_info()` and cannot be used in `talk()`.
- `self.b` reads the variable from the class; assigning `self.b = ...` inside
  `__init__` makes it a per-object instance variable.
