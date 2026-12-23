# Inheritance in Python

**Inheritance** lets a child class reuse the attributes and methods of a parent
class. It promotes code reuse and models real-world "is-a" relationships.

- **Single** — one child inherits from one parent
- **Multi-level** — `GrandFather -> Father -> child`
- **Multiple** — one child inherits from two parents
- **Hierarchical** — one parent has multiple children

## Examples in this folder

| File | What it shows |
|---|---|
| `92_Single_Inheritance.py` | `child` inherits `speak()` from `BaseTest` |
| `93_MultiLevelInheritance.py` | `GrandFather -> Father -> child` chain |
| `94_Multiple_Inheritance.py` | `Test` inherits from both `APIBase` and `DataBase` |
| `95_Hierarichal_Inheritance.py` | `LoginTest` and `SignUpTest` both inherit `BaseTest` |

## Quick reference

```python
class BaseTest:
    def speak(self):
        print("Speaking ...")

class child(BaseTest):
    def run(self):
        self.speak()
        print("running")

obj_ref_child = child()
obj_ref_child.run()
```

Multiple inheritance:

```python
class APIBase:
    def apiTesting(self):
        print("Api Test !!")

class DataBase:
    def dataBaseConn(self):
        print("DataBase Connection")

class Test(APIBase, DataBase):
    def run(self):
        print("Run the API & DB")
        self.apiTesting()
        self.dataBaseConn()
```

## Run

```bash
python 92_Single_Inheritance.py
```

## Notes

- A child inherits every method of its parent and can call it via `self`.
- With multiple inheritance, the attribute lookup order follows Python's MRO
  (left parent first).
- Base classes here act like test setup: `95_Hierarichal_Inheritance.py` models
  `setUp()` shared by login and sign-up tests.
