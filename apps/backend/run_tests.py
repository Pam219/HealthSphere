import sys
import pytest

if __name__ == "__main__":
    print("==================================================")
    print(" HEALTHSPHERE AI - AUTOMATED PREDICTOR TEST SUITE")
    print("==================================================")
    exit_code = pytest.main(["-v", "tests/"])
    sys.exit(exit_code)
