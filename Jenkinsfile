pipeline {
  agent any

  options {
    skipDefaultCheckout(true)
  }

  environment {
    DOCKER_API_VERSION = "1.43"
  }

  stages {
    stage("Prepare local workspace") {
      steps {
        deleteDir()
        sh "cp -a /workspace/. ${WORKSPACE}/"
      }
    }

    stage("Install dependencies") {
      agent {
        docker {
          image "mcr.microsoft.com/playwright:v1.58.2-jammy"
          args "--ipc=host"
          reuseNode true
        }
      }
      steps {
        sh "npm ci"
      }
    }

    stage("Run Playwright tests") {
      agent {
        docker {
          image "mcr.microsoft.com/playwright:v1.58.2-jammy"
          args "--ipc=host"
          reuseNode true
        }
      }
      environment {
        PLAYWRIGHT_JUNIT_OUTPUT_NAME = "results.xml"
      }
      steps {
        sh """
          set -eu
          npm run start > server.log 2>&1 &
          SERVER_PID=\$!
          trap 'kill \$SERVER_PID || true' EXIT
          for i in \$(seq 1 30); do
            if curl -fsS http://127.0.0.1:3001 >/dev/null; then
              break
            fi
            sleep 1
          done
          curl -fsS http://127.0.0.1:3001 >/dev/null
          npx playwright test --reporter=line,junit --output=test-results
        """
      }
      post {
        always {
          junit allowEmptyResults: true, testResults: "results.xml"
          archiveArtifacts allowEmptyArchive: true, artifacts: "playwright-report/**, test-results/**, results.xml, server.log"
        }
      }
    }
  }
}
