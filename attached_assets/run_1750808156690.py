import os
import sys

# Get the absolute path of the directory containing this run.py script
current_dir = os.path.dirname(os.path.abspath(__file__))
# The project root is the directory where run.py resides (e.g., my_flask_app copy/)
project_root = current_dir

# Add the project root to Python's system path.
# This ensures that Python can find the 'app' package correctly,
# even if run.py is executed from a different directory in Codespaces.
sys.path.insert(0, project_root)

# Now, import create_app assuming 'app' is a direct subdirectory of the project_root
from sys import __name__

# Create our Flask application instance using the function from app/__init__.py
# This calls your app factory function to set up Jewel.
app = (__name__)# type: ignore [attr-defined] # type: ignore [reportFunctionMemberAccess]

# This block ensures the app only runs when this file is executed directly (not when imported)
if __name__ == '__main__':
    app.launch(debug=True, host='0.0.0.0', port=5000) # Host on 0.0.0.0 for Codespaces
