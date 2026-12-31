from collections import OrderedDict
from math import ceil
from threading import Lock
from time import monotonic


class RateLimiter:
    """Per-process, fixed 60-second windows. Never retain request contents."""

    def __init__(self, capacity=20000):
        self.capacity = capacity
        self.windows = OrderedDict()
        self.lock = Lock()

    def retry_after(self, key, limit):
        with self.lock:
            now = monotonic()
            while self.windows and next(iter(self.windows.values()))[0] <= now:
                self.windows.popitem(last=False)
            if key not in self.windows and len(self.windows) >= self.capacity:
                return max(1, ceil(next(iter(self.windows.values()))[0] - now))
            end, count = self.windows.get(key, (now + 60, 0))
            if count >= limit:
                return ceil(end - now)
            self.windows[key] = (end, count + 1)
            return 0
