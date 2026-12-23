# Static Variables and Methods in Python

- **Static (class) variables** are shared by all objects of a class and belong to
  the class itself, not to any instance.
- **`@staticmethod`** defines a method that does not receive `self` or `cls`; call
  it on the class without creating an object.
- **`@classmethod`** receives `cls` as its first argument and is also callable on
  the class.

## Examples in this folder

| File | What it shows |
|---|---|
| `105_static.py` | `courseName` is one class variable shared by every `AITB` student |
| `106_Static.py` | `@staticmethod` readers called directly on the class from test cases |
| `107_Non_Static.py` | `@classmethod` (`div`) vs `@staticmethod` (`sum`) |

## Quick reference

```python
global_var = 10

class AITB:
    courseName = "AITB5x"        # Class variable shared by the students

    def __init__(self, name):
        l = 10                   # Local variable
        self.name = name         # Instance variable for this student

    def display(self):
        print("Hi,", self.name, "you are in ", AITB.courseName)

s1 = AITB("Amit")
s2 = AITB("Lucky")
s1.display()
s2.display()
```

Static method called without an object:

```python
class ExcelReader:
    @staticmethod
    def readExcel():
        print("Reading Excel")

ExcelReader.readExcel()
```

Class method vs static method:

```python
class MathOperation:
    @classmethod
    def div(self, a, b):
        return a / b

    @staticmethod
    def sum(a, b):
        return a + b

t = MathOperation()
print(t.div(10, 10))               # needs an object
print(MathOperation.sum(10, 10))   # static
```

## Run

```bash
python 105_static.py
```

## Notes

- Changing `AITB.courseName` changes it for all objects because it is class-level.
- `@staticmethod` has no access to `self` or `cls` — it is a plain function living
  inside a class, useful for utility helpers such as file/DB readers.
- `@classmethod` receives the class (`cls`) and can access or modify class state.
