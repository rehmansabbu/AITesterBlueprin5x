# Constructor in Python

A **constructor** is the special method `__init__()` that runs automatically when
an object is created. It initialises the object's attributes.

- **`__init__()`** — the constructor method; runs whenever an object is created
- **Default constructor** — takes only `self` (no extra arguments)
- **Parameterised constructor** — accepts arguments to set attribute values
- **`self`** — refers to the object being created

## Examples in this folder

| File | What it shows |
|---|---|
| `82_Pr_Cons.py` | Parameterised constructor: `Dog("Moti", "Mastii")` sets name and breed |
| `83_Default_Const.py` | Default constructor: `__init__(self)` prints when an object is created |
| `84_UI_Class.py` | Constructor that reads attribute values from user input |
| `85_IQ.py` | A `Calc` class with a default constructor and `sum/sub/mul/division` methods |
| `86_BabyIQ.py` | Parameterised constructor with two `Baby` objects |

## Quick reference

```python
class Dog:
    name = None
    breed = None

    # Parameterised Constructor
    def __init__(self, nameGiven, breedGiven):
        print("Parametrized Constructor")
        self.name = nameGiven
        self.breed = breedGiven

    def bark(self):
        print("Dog is Barking ", self.name)

obj_ref_dog = Dog("Moti", "Mastii")
obj_ref_dog.bark()
```

Default constructor:

```python
class Iphone:
    model = None

    def __init__(self):
        print("I will be called when object is created")

    def talk(self):
        print("Talking")

obj_ref_phone = Iphone()
obj_ref_phone.talk()
```

## Run

```bash
python 82_Pr_Cons.py
```

## Notes

- `__init__` is **not** the class name and is never called explicitly — Python
  invokes it when the object is created.
- Arguments passed to `Class(args)` are forwarded to `__init__(self, args)`.
- Each object gets its own attributes: `Dog("Moti", ...)` and `Dog("Kallu", ...)`
  hold different `name`/`breed` values.
- `84_UI_Class.py` and `85_IQ.py` prompt for input when run.
