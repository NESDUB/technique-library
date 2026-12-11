"""Optional project check; canonical logic lives in library.py."""
from library import check

if __name__ == "__main__":
    print(f"Catalog OK: {check()} resources")
