from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
import requests
import os

load_dotenv()

app = Flask(__name__)
CORS(app)

JENKINS_URL = os.getenv("JENKINS_URL")
JENKINS_USER = os.getenv("JENKINS_USER")
JENKINS_API_TOKEN = os.getenv("JENKINS_API_TOKEN")
JENKINS_JOB = os.getenv("JENKINS_JOB")


@app.route("/")
def home():
    return jsonify({
        "message": "Hybrid Cloud Backend is running",
        "status": "success"
    })


@app.route("/deploy", methods=["POST"])
def deploy():

    data = request.get_json(silent=True) or {}
    deployment = data.get("deployment")

    if deployment not in ["Private Cloud", "Public Cloud"]:
        return jsonify({
            "status": "error",
            "message": "Invalid deployment environment"
        }), 400

    if not all([JENKINS_URL, JENKINS_USER,
                JENKINS_API_TOKEN, JENKINS_JOB]):
        return jsonify({
            "status": "error",
            "message": "Jenkins configuration is incomplete"
        }), 500

    try:
        url = f"{JENKINS_URL}/job/{JENKINS_JOB}/buildWithParameters"

        response = requests.post(
            url,
            params={"DEPLOY_TARGET": deployment},
            auth=(JENKINS_USER, JENKINS_API_TOKEN),
            timeout=30
        )

        if response.status_code in [200, 201, 202, 302]:
            return jsonify({
                "status": "success",
                "message": "Jenkins deployment started successfully",
                "deployment": deployment
            }), 200

        return jsonify({
            "status": "error",
            "message": "Jenkins rejected the deployment request",
            "jenkins_status": response.status_code
        }), 502

    except requests.RequestException as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)