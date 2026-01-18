import os
from twilio.rest import Client
from flask import Flask, render_template, request, jsonify, redirect

from flask_cors import CORS
from chatbot import generate_response  


# ===== TWILIO CONFIGURATION =====
# NEVER put real credentials here. Use environment variables.
TWILIO_ACCOUNT_SID = os.environ.get('TWILIO_ACCOUNT_SID', '')
TWILIO_AUTH_TOKEN = os.environ.get('TWILIO_AUTH_TOKEN', '')
TWILIO_PHONE_NUMBER = os.environ.get('TWILIO_PHONE_NUMBER', '')
ADMIN_PHONE_NUMBER = os.environ.get('ADMIN_PHONE_NUMBER', '')
# ===== END TWILIO =====

client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

def send_alert_to_admin(user_message):
    message_body = f"ALERT: A user has expressed suicidal thoughts.\nMessage: '{user_message}'"
    
    try:
        message = client.messages.create(
            body=message_body,
            from_=TWILIO_PHONE_NUMBER,
            to=ADMIN_PHONE_NUMBER
        )
        print(f"Alert sent to admin. SID: {message.sid}")
    except Exception as e:
        print(f"Error sending alert: {e}")


app = Flask(__name__)
CORS(app)

# Redirect root to /signin
@app.route("/")
def index():
    return redirect("/signin")  

@app.route("/signup")
def signup():
    return render_template("signup.html")  

@app.route("/signin")
def signin():
    return render_template("signin.html")  

@app.route("/home")
def home():
    return render_template("homepage.html")  

@app.route("/positive")
def positive():
    return render_template("positive.html") 

@app.route("/add_positive")
def add_positive():
    return render_template("add_positive.html") 

@app.route("/chatbot")
def chatbot():
    return render_template("chatbot.html") 

@app.route("/about")
def about():
    return render_template("about.html") 

@app.route("/contact")
def contact():
    return render_template("contact.html") 

@app.route("/blog")
def blog():
    print("Blog route hit!")
    return render_template("blog.html")  

@app.route("/predict", methods=["POST"])
def predict():
    text = request.get_json().get("message")
    if not text:
        return jsonify({"answer": "Please enter a message."})
    response = generate_response(text) 
    suicidal_keywords = [
        "I want to end my life", "I feel like giving up", "I don’t want to live anymore",
        "I want to die", "No one cares about me", "I feel hopeless"
    ]
    
    for keyword in suicidal_keywords:
        if keyword.lower() in text.lower():
            send_alert_to_admin(text)
            break  

    return jsonify({"answer": response})


if __name__ == "__main__":
    print("Starting Flask server...")
    app.run(debug=True, host="127.0.0.1", port=5000)
