/**
 * Jenkinsfile — CI pipeline for automation-api-test-sample (Playwright API automation).
 *
 * Stages:
 *  1. checkout
 *  2. setup (install dependencies + Playwright browsers)
 *  3. lint (TypeScript compile / type check)
 *  4. test (run API test suite in parallel, produce HTML + JSON reports)
 *  5. reports (archive reports as build artifacts)
 *
 * Environment variables (set via Jenkins credentials / env injection):
 *  API_BASE_URL   - base URL verified from the OpenAPI spec server URL
 *  AUTH_EMAIL / AUTH_PASSWORD - demo credentials (never hardcoded)
 *  CI             - set to 'true' by Jenkins
 */
pipeline {
    agent any

    environment {
        CI = 'true'
        NODE_HOME = tool 'nodejs'
    }

    options {
        timestamps()
        ansiColor('xterm')
        disableResume()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Setup') {
            steps {
                sh 'node --version && npm --version'
                sh 'npm ci'
                sh 'npx playwright install --with-deps chromium'
            }
        }
        stage('Lint / Type check') {
            steps {
                sh 'npx tsc --noEmit'
            }
        }
        stage('Test') {
            steps {
                sh '''
                npx playwright test --workers=2
                '''
            }
            post {
                always {
                    archiveArtifacts artifacts: 'playwright-report/**, report.json', allowEmptyArchive: true
                }
            }
        }
        stage('Publish Reports') {
            steps {
                // Reports are available under playwright-report/ and report.json
                echo 'Reports generated: playwright-report (HTML), report.json (JSON)'
            }
        }
    }

    post {
        failure {
            echo 'Pipeline failed. Check test-results/ and playwright-report/ for details.'
        }
        cleanup {
            // Optional: clean up node_modules / report dirs between runs
        }
    }
}
