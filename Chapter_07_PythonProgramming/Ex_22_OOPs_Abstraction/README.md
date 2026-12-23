# Abstraction in Python

**Abstraction** hides complex implementation details and exposes only the
essential features of an object.

To create an abstract class in Python:

1. Import `ABC` and `abstractmethod` from the `abc` module.
2. Define a class that inherits from `ABC`.
3. Mark required methods with the `@abstractmethod` decorator.

## Examples in this folder

| File | What it shows |
|---|---|
| `102_Example.py` | A `Father(ABC)` base with a `loan()` hook and `Amit` implementing it |
| `103.py` | `BrowserManger(ABC)` with an abstract `start()` and a shared concrete `stop()` |
| `104_Car.py` | `Car` fulfils the abstract `start/stop/setGear` and drives the car |

## Quick reference

```python
from abc import ABC, abstractmethod

class BrowserManger(ABC):
    @abstractmethod
    def start(self):
        pass

    def stop(self):
        print("Stop command, common")

class ChromeBrowser(BrowserManger):
    def start(self):
        print("We are starting the chrome")

tc = ChromeBrowser()
tc.start()
tc.stop()
```

Abstract methods with concrete implementations:

```python
from abc import ABC, abstractmethod

class GearBox(ABC):
    @abstractmethod
    def setGear(self):
        pass

class Car(Engine, GearBox):
    def start(self):
        print("Starting")

    def stop(self):
        print("Stop")

    def setGear(self):
        print("Gearbox is ready")

    def drive(self):
        self.start()
        self.setGear()
        self.stop()
```

## Run

```bash
python 103.py
```

## Notes

- An abstract class means the subclass **must** implement every `@abstractmethod`
  before it can be instantiated; otherwise Python raises `TypeError`.
- Concrete methods (like `stop()` in `103.py`) are inherited as-is.
- `102_Example.py` defines `loan()` in `Father` without `@abstractmethod`, so it
  is a normal method that `Amit` overrides.
