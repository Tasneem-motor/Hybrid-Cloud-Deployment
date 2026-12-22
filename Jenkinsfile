pipeline {
    agent any

    parameters {
        choice(
            name: 'DEPLOY_TARGET',
            choices: ['Private Cloud', 'Public Cloud'],
            description: 'Select where you want to deploy the application'
        )
    }

    environment {
        DOCKER_IMAGE = 'tasneem786/hybrid-cloud-app'
        DOCKER_TAG = 'v1'
        KUBECONFIG = '/var/lib/jenkins/.kube/config'
        AWS_HOST = '16.176.1.156'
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
                sh '''
                    docker rm -f hybrid-test || true
                    docker run -d  -p 5001:5000 --name hybrid-test $DOCKER_IMAGE:$DOCKER_TAG

                    echo "Waiting for Flask application..."

                    for i in $(seq 1 15)
                    do
                        if curl -fsS http://localhost:5001/health; then
                            echo "Application health check successful!"
                            docker rm -f hybrid-test
                            exit 0
                        fi

                        echo "Waiting... attempt $i"
                        sleep 2
                    done

                    echo "Application failed to start."
                    docker logs hybrid-test
                    exit 1
                 '''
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
            when {
                expression {
                    params.DEPLOY_TARGET == 'Private Cloud'
                }
            }
            steps {
                sh '''
                    kubectl apply -f kubernetes/deployment.yaml
                    kubectl apply -f kubernetes/service.yaml
                    kubectl rollout restart deployment/hybrid-cloud-deployment
                    kubectl rollout status deployment/hybrid-cloud-deployment --timeout=120s
                '''
            }
        }

        stage('Deploy to Public Cloud') {
            when {
                expression {
                    params.DEPLOY_TARGET == 'Public Cloud'
                }
            }
            steps {
                withCredentials([sshUserPrivateKey(
                    credentialsId: 'aws-ec2-ssh',
                    keyFileVariable: 'SSH_KEY',
                    usernameVariable: 'SSH_USER'
                )]) {
                    sh '''
                        ssh -i "$SSH_KEY" \
                            -o StrictHostKeyChecking=yes \
                            "$SSH_USER@$AWS_HOST" '

                            set -e

                            sudo docker pull tasneem786/hybrid-cloud-app:v1

                            sudo docker rm -f hybrid-app || true

                            sudo docker run -d \
                                --restart unless-stopped \
                                -p 5000:5000 \
                                --name hybrid-app \
                                tasneem786/hybrid-cloud-app:v1

                            echo "Application deployed successfully to AWS EC2"
                        '
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'Application successfully built, tested and deployed!'
        }

        failure {
            echo 'Pipeline failed. Check the Console Output.'
            sh 'docker rm -f hybrid-test || true'
        }
    }
}