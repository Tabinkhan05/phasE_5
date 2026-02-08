# Quickstart Guide: Todo Chatbot Platform

## Overview
This guide will help you get the Todo Chatbot Platform up and running quickly on your local machine using Minikube. The platform follows a microservices architecture with Dapr for service communication and event management.

## Prerequisites
- Docker
- Minikube
- kubectl
- Dapr CLI
- Helm 3

## Step 1: Install Dapr
```bash
# Download and install Dapr CLI
wget -q https://raw.githubusercontent.com/dapr/cli/master/install/install.sh -O - | /bin/bash

# Initialize Dapr on your local machine
dapr init
```

## Step 2: Start Minikube
```bash
# Start Minikube with sufficient resources
minikube start --memory=8192 --cpus=4

# Enable required Minikube addons
minikube addons enable ingress
minikube addons enable metrics-server
```

## Step 3: Deploy Dapr to Minikube
```bash
# Deploy Dapr to your Kubernetes cluster
dapr init -k
```

## Step 4: Clone and Navigate to the Repository
```bash
# Clone your repository (replace with your actual repository)
git clone https://github.com/your-org/todo-chatbot-platform.git
cd todo-chatbot-platform
```

## Step 5: Deploy the Platform Using Helm
```bash
# Add the Dapr Helm repo
helm repo add dapr https://dapr.github.io/helm-charts
helm repo update

# Create namespace for the platform
kubectl create namespace todo-chatbot

# Install the platform using Helm
helm install todo-chatbot ./deploy/helm --namespace todo-chatbot --wait
```

## Step 6: Verify the Deployment
```bash
# Check that all pods are running
kubectl get pods -n todo-chatbot

# Check Dapr sidecars are injected
kubectl get pods -n todo-chatbot -o yaml | grep dapr.io/app-id

# Port forward to access the Chat API
kubectl port-forward svc/chat-api-service -n todo-chatbot 8080:80
```

## Step 7: Test the Platform
```bash
# Test the chat API
curl -X POST http://localhost:8080/api/chat/process \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-123",
    "message": "Add buy groceries to my tasks"
  }'
```

## Step 8: Access the Frontend
```bash
# Port forward to access the frontend
kubectl port-forward svc/frontend-service -n todo-chatbot 3000:80

# Visit http://localhost:3000 in your browser
```

## Step 9: Explore Dapr Components
```bash
# Check Dapr components
dapr components -k

# Check Dapr status of your applications
dapr status -k
```

## Useful Commands

### View Application Logs
```bash
# View logs for a specific service
kubectl logs -f deployment/task-domain-service -n todo-chatbot

# View logs for all services
kubectl get pods -n todo-chatbot | grep deployment | awk '{print $1}' | xargs -I {} kubectl logs {} -n todo-chatbot
```

### Scale Services
```bash
# Scale a service (example: scale task domain service to 3 replicas)
kubectl scale deployment task-domain-service -n todo-chatbot --replicas=3
```

### Update Configuration
```bash
# Update a configmap
kubectl edit configmap app-config -n todo-chatbot

# Restart deployments to pick up config changes
kubectl rollout restart deployment -n todo-chatbot
```

## Troubleshooting

### Common Issues
1. **Pods stuck in Pending state**: Check if you have enough resources allocated to Minikube
2. **Dapr sidecar not injected**: Verify Dapr is properly installed and annotations are correct
3. **Services not accessible**: Check if port forwarding is set up correctly

### Check Dapr Health
```bash
# Check Dapr runtime status
dapr status -k

# Check Dapr logs
kubectl logs -l app=dapr-placement-server -n dapr-system
```

### Reset Everything
```bash
# Uninstall the platform
helm uninstall todo-chatbot -n todo-chatbot

# Remove Dapr
dapr uninstall -k

# Stop and delete Minikube
minikube stop
minikube delete
```

## Next Steps
- Review the architecture documentation in the `docs/` directory
- Customize the platform for your specific needs
- Set up monitoring and observability
- Configure production-ready ingress
- Set up CI/CD pipelines