<!-- SYNC IMPACT REPORT
Version change: N/A -> 1.0.0
Modified principles: None (new constitution)
Added sections: All sections (new constitution)
Removed sections: None
Templates requiring updates: 
- ✅ .specify/templates/plan-template.md - Updated to reflect new principles
- ✅ .specify/templates/spec-template.md - Updated to reflect new principles  
- ✅ .specify/templates/tasks-template.md - Updated to reflect new principles
- ⚠️  .specify/templates/commands/*.md - Review for alignment with new principles
- ⚠️  README.md - Update references to new constitution
Follow-up TODOs: None
-->

# Todo Chatbot Platform Constitution

## Core Engineering Principles

### I. Spec-Driven Development (NON-NEGOTIABLE)
Every feature and change must begin with an approved specification document; No code implementation without a corresponding approved task derived from specifications; All development follows the Specify → Plan → Tasks → Implement workflow.

### II. Event-Driven, Asynchronous-First Design
All system interactions must be designed around event-driven architecture; Synchronous communication is prohibited except where absolutely necessary and explicitly approved; Systems must handle eventual consistency and distributed state challenges.

### III. Test-First Approach
All code must be accompanied by comprehensive tests before implementation; Unit tests for business logic, integration tests for service boundaries, and end-to-end tests for critical user journeys; Continuous integration must pass before any merge.

## Architectural Constraints

### IV. Kubernetes-Native Microservices
All services must be designed as independently deployable microservices; Each service must run in containers orchestrated by Kubernetes; Services must be stateless where possible with externalized state management.

### V. Dapr-Mandated Service Communication
All inter-service communication must use Dapr Service Invocation or Dapr Pub/Sub; Direct HTTP/gRPC calls between services are prohibited; No direct client libraries for infrastructure components in application code.

### VI. Infrastructure Abstraction
Application code must not contain direct dependencies on infrastructure components; All infrastructure concerns (messaging, state, secrets) must be accessed through Dapr building blocks; Code must run unchanged across Minikube and managed Kubernetes environments.

## Dapr Mandates

### VII. Pub/Sub Access Control
All messaging must be handled exclusively through Dapr Pub/Sub building blocks; No direct Kafka, RabbitMQ, or other message broker client libraries in application code; Message serialization and deserialization must use Dapr's built-in capabilities.

### VIII. State Management Through Dapr
All state persistence must use Dapr State APIs; No direct database connections or ORM libraries in application code; State operations must leverage Dapr's consistency and concurrency features.

### IX. Secret Management Compliance
No secrets, credentials, or sensitive information may appear in source code, environment variables, or configuration files; All secrets must be retrieved exclusively through Dapr Secret APIs; Secrets must be stored in secure infrastructure components (HashiCorp Vault, Azure Key Vault, etc.).

### X. Scheduled Operations via Dapr
All scheduled or time-based operations must use Dapr Jobs API or Dapr Bindings; No cron jobs, timers, or scheduling libraries directly in application code; Scheduled operations must be resilient to service restarts and scaling events.

## Kafka & Messaging Rules

### XI. Infrastructure-Layer Messaging
Kafka is an infrastructure concern, not an application concern; Application code must not contain direct Kafka client implementations; All Kafka interactions must be abstracted through Dapr Pub/Sub building blocks.

### XII. Event Decoupling
Event producers and consumers must be fully decoupled with no direct dependencies; Event schemas must be explicit, versionable, and maintained for backward compatibility; Consumer groups must handle events idempotently to prevent duplicate processing issues.

### XIII. Event Schema Management
All events must have explicit, versioned schemas defined in a central schema registry; Schema evolution must maintain backward compatibility; Event contracts must be documented and validated at runtime.

## Cloud & Deployment Rules

### XIV. Cloud Portability
Applications must run unchanged on Minikube and managed Kubernetes platforms (AKS/GKE/EKS); No cloud-specific code or conditional logic based on environment detection; Cloud-specific configurations must be handled through Kubernetes ConfigMaps and Secrets.

### XV. Helm-Only Deployments
Helm is the only approved deployment mechanism for all services; All deployment manifests must be expressed as Helm charts; Deployment pipelines must use Helm for all installation and upgrade operations.

### XVI. Configuration Over Code
Cloud-specific logic must reside in configuration, not in application code; Environment differences must be handled through Kubernetes ConfigMaps and Secrets; Feature flags must be managed externally to application code.

## Security & Reliability

### XVII. Least Privilege Security
All services must operate with minimal required permissions; RBAC policies must be defined with principle of least privilege; Network policies must restrict inter-service communication to necessary connections only.

### XVIII. Idempotent Event Processing
All event handlers must be designed to process duplicate events safely; Event processing must be resilient to retries and failures; State changes must be atomic and consistent even with repeated event processing.

### XIX. At-Least-Once Delivery Assumption
Systems must be designed assuming at-least-once message delivery; Consumers must handle duplicate messages gracefully; Side effects of message processing must be idempotent.

## Observability & Operations

### XX. Structured Logging Requirement
All services must implement structured logging with consistent field formats; Log messages must include correlation IDs for distributed tracing; Logs must be machine-parseable for automated monitoring and alerting.

### XXI. Failure Visibility
All failures must be visible through structured logs with appropriate error codes; No silent failures or swallowed exceptions; Error conditions must be logged with sufficient context for debugging.

### XXII. Distributed Tracing
All service interactions must participate in distributed tracing; Request correlation must be maintained across service boundaries; Performance metrics must be collected and aggregated for system health monitoring.

## Agent Behavior Constraints

### XXIII. Workflow Adherence
AI agents must follow the Specify → Plan → Tasks → Implement sequence without deviation; Agents must stop and request clarification if specifications are incomplete or ambiguous; Creative or improvised coding is strictly forbidden.

### XXIV. Specification Compliance
Agents must not implement features not explicitly defined in approved specifications; Any deviations from specifications require explicit approval before implementation; Agents must validate all code against constitutional principles.

## Governance

This constitution supersedes all other development practices and guidelines; Amendments require formal documentation, team approval, and migration planning; All pull requests and code reviews must verify compliance with constitutional principles; Violations of constitutional principles must be addressed before code acceptance.

**Version**: 1.0.0 | **Ratified**: 2026-02-08 | **Last Amended**: 2026-02-08