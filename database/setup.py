"""Initialize the local TrustTrace SQLite database."""

import argparse
from pathlib import Path
import sys


REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPOSITORY_ROOT))

from backend.member3.db import initialize_database


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--db",
        default=str(REPOSITORY_ROOT / "instance" / "trusttrace.db"),
        help="SQLite database path (default: instance/trusttrace.db)",
    )
    args = parser.parse_args()
    initialize_database(args.db)
    print("TrustTrace database initialized at {}".format(Path(args.db).resolve()))


if __name__ == "__main__":
    main()
