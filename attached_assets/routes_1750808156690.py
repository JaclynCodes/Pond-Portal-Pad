from flask import Blueprint, render_template, request, jsonify, current_app
from app.models import Jewel # We need to import the Jewel class here for type hinting


main_bp = Blueprint('main', __name__)

# The Jewel instance is created and managed by app/__init__.py and attached to current_app.

# This function runs before every request to this blueprint
# It ensures the 'jewel_instance' is properly loaded from current_app into the request context.
@main_bp.before_app_request
def load_jewel_for_request():
    pass # An empty function to satisfy the decorator


@main_bp.route('/')
def index():
    # Access Jewel instance from the current app object.
    jewel_instance = current_app.jewel # type: Jewel # type: ignore [attr-defined]
    current_app.logger.info("Serving index page.")
    return render_template('index.html')


@main_bp.route('/process_message', methods=['POST'])
def process_message():
    # Access Jewel instance from the current app object.
    jewel_instance = current_app.jewel # type: Jewel # type: ignore [attr-defined]

    data = request.get_json()
    user_input = data.get('user_input', '')
    simulated_emotion = data.get('simulated_emotion', 'neutral')
    simulated_intensity = float(data.get('simulated_intensity', 0.0)) # Ensure simulated_intensity is parsed as a float

    # Step 1-3: Orchestrate Jewel's full response cycle via her new top-level method
    final_response_data = jewel_instance.generate_jewel_response(
        user_input,
        simulated_emotion_quality=simulated_emotion,
        simulated_intensity=simulated_intensity
    )

    # The generate_jewel_response method in models.py now returns all the structured data
    # that routes.py needs to send back to the frontend.
    return jsonify({
        "jewel_response": final_response_data['jewel_response'],
        "chosen_type": final_response_data['chosen_type'],
        "chosen_score": final_response_data['chosen_score'],
        "attention_report": final_response_data['attention_report'],
        "jewel_state_info": final_response_data['jewel_state_info']
    })
