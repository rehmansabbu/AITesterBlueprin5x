# Encapsulation in Python

**Encapsulation** means wrapping data and methods into a single unit — a class —
and controlling how that data is accessed.

- **Public** (`name`) — accessible from anywhere
- **Protected** (`_name`) — accessible, but by convention only inside the class
  and its subclasses
- **Private** (`__name`) — name-mangled; not accessible directly from outside
- Private methods (`__method`) are called only from within the class

## Examples in this folder

| File | What it shows |
|---|---|
| `88_EncapBad.py` | A login class with public `email` and `password` attributes |
| `89_EncapGood.py` | Makes `__password` private, keeping it hidden from outside access |
| `90_Encap_PPP.py` | Public, protected and private attributes plus private methods |
| `91_REAL_Encap.py` | A `Home` analogy for public / protected / private members |

## Quick reference

```python
class TestExample:
    def __init__(self):
        self.driver = "Chrome"        # Public
        self._config = "STAG"         # Protected
        self.__api__key = "ABC12345"  # Private

    def show(self):
        print(f"Driver: {self.driver}")
        print(f"Config: {self._config}")
        print(f"API Key: {self.__api__key}")

    def __private_method1(self):
        pass

    def work(self):
        self.__private_method1()
```

Access levels:

```python
# print(obj.driver)       # Public — accessible
# print(obj._config)      # Protected — accessible but discouraged
# print(obj.__api__key)   # Private — AttributeError
```

## Run

```bash
python 90_Encap_PPP.py
```

## Notes

- Python has no true private members; `__name` is *name-mangled* to
  `_ClassName__name`, which is what makes external access fail.
- A single underscore `_name` is a convention only — Python does not block access.
- `89_EncapGood.py` calls `loginConfirm()`, which is not defined in that class —
  running it raises an `AttributeError`; `88_EncapBad.py` has the method.
- `91_REAL_Encap.py` shows how a public attribute is readable while the private one
  is commented out for the same reason as above.
