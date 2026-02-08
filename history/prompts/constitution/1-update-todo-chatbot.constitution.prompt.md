---
id: 1
title: "Update Todo Chatbot"
stage: constitution
date_iso: 2026-02-08
surface: agent
model: Qwen Code
feature: none
branch: main
user: user
command: "/sp.constitution"
labels: ["constitution", "todo-chatbot", "spec-kit-plus"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files_yaml:
  - ".specify/memory/constitution.md"
tests_yaml: []
---

# Constitution Update for Todo Chatbot Platform

## Original Prompt
```
You are an expert software architect and systems engineer.

We are building a production-grade, cloud-native, event-driven Todo Chatbot platform using:
- Kubernetes
- Dapr (Distributed Application Runtime)
- Kafka-compatible Pub/Sub (Redpanda / Confluent / Strimzi)
- Spec-KitPlus (Spec-Driven Development)

Your task is to generate ONLY the file: `speckit.constitution`.

This file defines the NON-NEGOTIABLE principles, constraints, and engineering rules for the entire project.

STRICT RULES:
- Do NOT generate code
- Do NOT generate plans or tasks
- Do NOT describe implementation details
- Do NOT invent features
- This file is about WHY and RULES, not WHAT or HOW

The constitution MUST include clearly separated sections for:

1. Core Engineering Principles
   - Spec-Driven Development is mandatory
   - No code without an approved task
   - Event-driven, asynchronous-first design

2. Architectural Constraints
   - Microservices deployed on Kubernetes
   - All inter-service communication must be event-driven or via Dapr Service Invocation
   - No direct Kafka, database, or secret client libraries in application code

3. Dapr Mandates
   - Pub/Sub must be accessed ONLY via Dapr
   - State must be accessed ONLY via Dapr State APIs
   - Secrets must NOT appear in source code or environment variables
   - Scheduled behavior must use Dapr Jobs API or Bindings

4. Kafka & Messaging Rules
   - Kafka is an infrastructure concern, not an application concern
   - Producers and consumers must be fully decoupled
   - Event schemas must be explicit, versionable, and backward-compatible

5. Cloud & Deployment Rules
   - Application must run unchanged on Minikube and managed Kubernetes (AKS / GKE / OKE)
   - Helm is the only allowed deployment mechanism
   - Cloud-specific logic must live in configuration, not code

6. Security & Reliability
   - Principle of least privilege
   - Idempotent event handlers
   - At-least-once delivery must be assumed

7. Observability & Operations
   - Structured logging required
   - Failures must be observable via logs
   - No silent failures allowed

8. Agent Behavior Constraints
   - Agents must follow: Specify → Plan → Tasks → Implement
   - Agents must stop and request clarification if specs are incomplete
   - Creative or improvised coding is forbidden

Tone:
- Professional
- Authoritative
- Clear and enforceable
- Written as a constitution, not a tutorial

Output:
- Return ONLY the contents of `speckit.constitution`
- Use Markdown
- Use concise bullet points
```

## Response Summary
Created a comprehensive constitution for the Todo Chatbot platform that incorporates all the required principles and constraints. The constitution includes 8 main sections with 24 specific principles covering:

1. Core Engineering Principles (Spec-Driven Development, Event-Driven Design, Test-First)
2. Architectural Constraints (Kubernetes-Native, Dapr-Mandated Communication, Infrastructure Abstraction)
3. Dapr Mandates (Pub/Sub, State Management, Secret Management, Scheduled Operations)
4. Kafka & Messaging Rules (Infrastructure-Layer, Event Decoupling, Schema Management)
5. Cloud & Deployment Rules (Portability, Helm-Only, Configuration Over Code)
6. Security & Reliability (Least Privilege, Idempotent Processing, Delivery Assumptions)
7. Observability & Operations (Structured Logging, Failure Visibility, Distributed Tracing)
8. Agent Behavior Constraints (Workflow Adherence, Specification Compliance)

The constitution follows the required format with numbered principles, clear descriptions, and authoritative language. It includes a governance section and version information.

## Outcome
Successfully created the project constitution file `.specify/memory/constitution.md` with all required principles and constraints for the Todo Chatbot platform. The constitution enforces Spec-Driven Development, Dapr mandates, event-driven architecture, and other critical engineering practices for the project.