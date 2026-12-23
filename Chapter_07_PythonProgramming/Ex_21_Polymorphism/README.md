# Polymorphism in Python

**Polymorphism** means **one function name, multiple forms/behaviours**.

- **Method overriding** — a child class redefines a parent method (runtime
  polymorphism)
- **Method overloading** — same name with different signatures; **Python does not
  support it natively** — the later definition replaces the earlier one
- Default parameter values can emulate overloads

## Examples in this folder

| File | What it shows |
|---|---|
| `96_poly.py` | A `Math` class with `add(a, b)` — the basic idea of one name, many behaviours |
| `97_MoverloadedNotSup.py` | Two `say_name` definitions; only the last one survives |
| `98_IQ.py` | Two `add` definitions; the wider signature is the one that remains |
| `99_IQ.py` | Three `make_http_request` definitions — again only the last is kept |
| `100_MethodOverriding.py` | `LoginTest` overrides `run()` from `BaseTest` |
| `101_IQ.py` | A 3-level class chain where `LoginTest` inherits `run()` unchanged |

## Quick reference

```python
class Math:
    def add(self, a, b):
        return a + b

obj_ref_t1 = Math()
print(obj_ref_t1.add(2, 3))
```

Overriding:

```python
class BaseTest:
    def run(self):
        print("Running the Base Test")

class LoginTest(BaseTest):
    def run(self):
        print("Runnning Login Test")
```

Overloading is not supported — the second method replaces the first:

```python
class Person:
    def say_name(self, name):
        print("Hi", name)

    def say_name(self, name, lastName="rahman"):   # replaces the one above
        print("Hi", name, lastName)
```

## Run

```bash
python 96_poly.py
```

## Notes

- In `97_IQ.py`, `98_IQ.py` and `99_IQ.py`, only the last definition of the method
  exists at runtime; the earlier ones are overwritten.
- Use default arguments (e.g. `auth=None`) or `*args` when a variable number of
  arguments is needed.
- `100_MethodOverriding.py` defines `LoginTest.run()` but instantiates `BaseTest`,
  so it prints the base message.
- `101_IQ.py` shows that an unmodified child reuses the inherited `run()`.
