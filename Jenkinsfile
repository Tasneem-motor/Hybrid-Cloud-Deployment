pipeline {
    agent any

    environment {
        DOCKER_IMAGE = 'tasneem786/hybrid-cloud-app'
        DOCKER_TAG = 'v1'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Getting application source code from GitHub'
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                dir('application') {
                    sh 'docker build -t $DOCKER_IMAGE:$DOCKER_TAG .'
                }
            }
        }

        stage('Test Application') {
            steps {
                sh 'docker run -d -p 5001:5000 --name hybrid-test $DOCKER_IMAGE:$DOCKER_TAG'
                sh 'sleep 5'
                sh 'curl -f http://localhost:5001/health'
                sh 'docker rm -f hybrid-test'
            }
        }

    }

    post {
        success {
            echo 'Application built and tested successfully!'
        }

        failure {
            echo 'Pipeline failed. Check the Jenkins console output.'
            sh 'docker rm -f hybrid-test || true'
        }
    }
}