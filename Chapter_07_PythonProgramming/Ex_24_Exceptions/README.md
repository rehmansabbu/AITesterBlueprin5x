# Exceptions in Python

**Exceptions** are errors that occur at runtime. Python lets you catch them with
`try / except`, run cleanup code with `finally`, run code only on success with
`else`, and define your own error types by subclassing `Exception`.

- **`try`** — code that may raise an error
- **`except`** — handles a specific exception type
- **`else`** — runs only when no exception was raised
- **`finally`** — runs whether or not an exception occurred
- **`raise`** — manually throw an exception; **custom exceptions** subclass `Exception`

## Examples in this folder

| File | What it shows |
|---|---|
| `108_Exception.py` | Handling `ZeroDivisionError` with `except ... as` |
| `109.py` | `IndentationError` handler |
| `110.py` | `NameError` from an undefined variable |
| `111.py` | `TypeError` from `1 + "1"` |
| `112.py` | `IndexError` from an out-of-range list index |
| `113` | Unhandled `ZeroDivisionError` — divides by `b` with no `try` |
| `114_try_except.py` | Division with `try / except ZeroDivisionError` |
| `115.py` | Catching `ValueError` and `ZeroDivisionError` separately |
| `116_Finally.py` | Adding a `finally` block that always runs |
| `117_Else.py` | `else` runs only when the `try` block succeeds |
| `118.py` | A custom `InvalidAgeException` and a `raise` of `ZeroDivisionError` |

## Quick reference

```python
try:
    a = int(input("Enter num 1"))
    b = int(input("Enter num 2"))
    c = a / b
    print(c)
except ValueError:
    print("Value Error")
except ZeroDivisionError:
    print("Div Error")
finally:
    print("I will always execute!")
```

```python
try:
    a = int(input("Enter num 1"))
    b = int(input("Enter num 2"))
    c = a / b
except ValueError:
    print("Value Error")
except ZeroDivisionError:
    print("Div Error")
else:            # Runs only if the try block succeeds
    print(c)
finally:
    print("I will always execute!")
```

Custom exception:

```python
class InvalidAgeException(Exception):
    pass

def can_you_drink(age):
    if age < 18:
        raise InvalidAgeException("Invalid age of drinking")

can_you_drink(17)   # raises InvalidAgeException
```

## Run

```bash
python 114_try_except.py
```

## Notes

- A file without a `.py` extension still runs: `python 113` — it demonstrates the
  uncaught `ZeroDivisionError` and stops with a traceback.
- `117_Else.py` prints the result inside `else`, so it only prints on success.
- `118.py` raises `InvalidAgeException` on the first call (`age = 17`) before the
  second call (`age = 25`) can run — wrap calls in `try / except` to continue.
- `finally` always runs, even when the `try` raised or returned early.
