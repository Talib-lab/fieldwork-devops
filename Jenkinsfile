pipeline {
  agent { label 'linux-docker' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  environment {
    COMPOSE_FILE = 'compose.yaml'
    COMPOSE_PROJECT_NAME = "fieldwork-${BUILD_NUMBER}"
  }
  stages {
    stage('Test') {
      steps {
        sh 'node --test tests/*.test.js'
      }
    }
    stage('Build') {
      steps { sh 'docker compose build' }
    }
    stage('Local staging') {
      steps {
        sh 'docker compose up --wait --wait-timeout 90'
        sh 'curl -fsS http://127.0.0.1:4173/health'
      }
      post { always { sh 'docker compose down' } }
    }
    stage('Release approval') {
      steps { input message: 'Approve tagging this tested local image?' }
    }
    stage('Local tag') {
      steps { sh 'docker tag "$COMPOSE_PROJECT_NAME-shop:latest" "fieldwork-shop:build-$BUILD_NUMBER"' }
    }
  }
}
