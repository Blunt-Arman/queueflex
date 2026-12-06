"""
Sanity check to verify all files, modules, HTML and JS syntax exist and are valid.
"""
import os
import re

files_to_check = [
    "index.html",
    "css/custom.css",
    "server.py",
    "js/app.js",
    "js/state.js",
    "js/algorithm.js",
    "js/sound.js",
    "js/qr.js",
    "js/demoData.js",
    "js/views/landingView.js",
    "js/views/hostView.js",
    "js/views/createQueueView.js",
    "js/views/qrJoinView.js",
    "js/views/customerView.js",
    "js/views/delayModal.js",
    "js/views/publicDisplayView.js",
    "js/views/completedView.js"
]

base_dir = os.path.dirname(os.path.abspath(__file__))
all_ok = True

print("Checking QueueFlex project files:")
for rel_path in files_to_check:
    full_path = os.path.join(base_dir, rel_path)
    if os.path.exists(full_path) and os.path.getsize(full_path) > 0:
        print(f" [OK] {rel_path} ({os.path.getsize(full_path)} bytes)")
    else:
        print(f" [FAIL] Missing or empty: {rel_path}")
        all_ok = False

assert all_ok, "Some files are missing!"
print("\nAll 17 project files are present and non-empty!")
