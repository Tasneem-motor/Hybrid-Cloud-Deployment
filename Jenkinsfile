pipeline {
    agent any

    environment {
        DOCKER_IMAGE = 'tasneem786/hybrid-cloud-app'
        DOCKER_TAG = 'v1'
        KUBECONFIG = '/var/lib/jenkins/.kube/config'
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
                sh 'docker rm -f hybrid-test || true'
                sh 'docker run -d -p 5001:5000 --name hybrid-test $DOCKER_IMAGE:$DOCKER_TAG'
                sh 'sleep 5'
                sh 'curl -f http://localhost:5001/health'
                sh 'docker rm -f hybrid-test'
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKER_USERNAME',
                    passwordVariable: 'DOCKER_PASSWORD'
                )]) {
                    sh '''
                        echo "$DOCKER_PASSWORD" | docker login -u "$DOCKER_USERNAME" --password-stdin
                        docker push $DOCKER_IMAGE:$DOCKER_TAG
                        docker logout
                    '''
                }
            }
        }

        stage('Deploy to Private Cloud') {
            steps {
                sh '''
                    kubectl apply -f kubernetes/deployment.yaml
                    kubectl apply -f kubernetes/service.yaml

                    kubectl rollout restart deployment/hybrid-cloud-deployment

                    kubectl rollout status deployment/hybrid-cloud-deployment --timeout=120s
                '''
            }
        }
    }

    post {
        success {
            echo 'Application successfully built, tested, pushed and deployed to Private Cloud!'
        }

        failure {
            echo 'Pipeline failed. Check the Console Output.'
            sh 'docker rm -f hybrid-test || true'
        }
    }
}