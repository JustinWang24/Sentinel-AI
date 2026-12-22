import sys


def test_python_version() -> None:
    assert sys.version_info[:2] == (3, 13)


def test_virtual_environment() -> None:
    assert sys.prefix != sys.base_prefix


def test_basic_arithmetic() -> None:
    assert 2 + 3 == 5
