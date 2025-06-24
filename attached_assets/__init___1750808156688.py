from flask import Flask # Correct: Import Flask class itself
import logging # Correct: Import the standard logging module
from logging.handlers import RotatingFileHandler
import os # CRUCIAL: Re-added import os
from app.models import Jewel # Import Jewel class

def create_app():
    app = Flask(__name__) # Correct: Initialize the Flask application here

    # --- Logging Configuration ---
    # Create 'logs' directory if it doesn't exist
    if not os.path.exists('logs'): # Correct: Uses os
        os.mkdir('logs')

    # Set up a RotatingFileHandler to write logs to a file.
    file_handler = RotatingFileHandler('logs/jewel.log', maxBytes=10240, backupCount=10)

    # Define the format of our log messages
    formatter = logging.Formatter(
        '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
    )
    file_handler.setFormatter(formatter)

    # Set the logging level
    file_handler.setLevel(logging.INFO)

    # Add the file handler to the Flask application's logger
    app.logger.addHandler(file_handler)

    # Set Flask's own logger level
    app.logger.setLevel(logging.INFO)
    app.logger.info('Jewel startup: Logging initialized') # Log a message when logging starts

    # --- Initialize Jewel instance and load state ---
    # Pass the app.logger instance to Jewel so she can log internally.
    # type: ignore comments are used to silence Pylance warnings about dynamic attributes.
    app.jewel = Jewel(logger=app.logger) # type: ignore [attr-defined] # Create the Jewel instance and attach it to the app object
    app.jewel.load_state() # type: ignore [attr-defined] # Load its state
    app.logger.info("Jewel instance initialized and state loaded at app startup.")

    # --- Blueprint Registration ---
    # Import the Blueprint here AFTER Jewel is attached to the app object.
    # type: ignore comment is used here to silence Pylance for dynamic attribute access.
    from app.routes import main_bp # type: ignore [attr-defined]
    app.register_blueprint(main_bp)

    return app # CRUCIAL: The return statement for the function is back
