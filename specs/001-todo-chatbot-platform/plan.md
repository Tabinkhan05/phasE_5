# Implementation Plan: Todo Chatbot Platform

**Feature Branch**: `001-todo-chatbot-platform`
**Created**: 2026-02-08
**Status**: Draft

## 1. System Overview

The Todo Chatbot Platform is an event-driven, microservices-based system that enables users to manage their tasks through natural language conversations with a chatbot. The architecture emphasizes loose coupling, scalability, and portability across different Kubernetes environments. The system follows an asynchronous-first design pattern with clear separation of concerns between services. Key design goals include achieving high availability, supporting horizontal scaling, maintaining strong security boundaries, and ensuring the system can run unchanged across local development, Minikube, and managed Kubernetes environments (AKS/GKE/EKS).

## 2. Component Breakdown

### Frontend Client
- **Purpose**: Provides the user interface for interacting with the chatbot
- **Responsibilities**: Rendering chat interface, sending user commands, displaying responses, showing real-time updates
- **What it does NOT do**: Processing natural language, storing task data, managing business logic

### Chat API Service
- **Purpose**: Acts as the entry point for user interactions with the system
- **Responsibilities**: Receiving user messages, parsing commands, validating requests, initiating task operations
- **What it does NOT do**: Storing task data, managing recurring tasks, sending notifications

### Task Domain Service
- **Purpose**: Manages the core task lifecycle and business logic
- **Responsibilities**: Creating, updating, completing, deleting tasks; managing task properties (due dates, priorities, tags); enforcing domain rules; emitting task-related events
- **What it does NOT do**: Handling scheduling, sending notifications, managing user sessions

### Recurring Task Service
- **Purpose**: Handles the creation of new task occurrences based on recurrence schedules
- **Responsibilities**: Monitoring completed recurring tasks, generating next occurrences, scheduling future recurrences
- **What it does NOT do**: Managing user authentication, storing primary task data, sending notifications

### Notification Service
- **Purpose**: Manages reminder delivery and notifications
- **Responsibilities**: Scheduling reminders, delivering notifications at exact times, handling delivery failures
- **What it does NOT do**: Managing task data, processing user commands, storing user preferences

### Audit Log Service
- **Purpose**: Maintains immutable records of all task-related actions
- **Responsibilities**: Recording all task operations, maintaining audit trail, ensuring immutability
- **What it does NOT do**: Managing primary task data, processing user requests, triggering business logic

### Real-Time Sync Service
- **Purpose**: Ensures changes appear across all connected clients in near real-time
- **Responsibilities**: Managing WebSocket connections, broadcasting updates, maintaining connection state
- **What it does NOT do**: Managing task business logic, storing primary task data, authenticating users

## 3. Event Model

### Task Lifecycle Events
- **Event Producers**: Task Domain Service
- **Events**: task-created, task-updated, task-completed, task-deleted
- **Consumers**: Audit Log Service, Real-Time Sync Service, Notification Service, Recurring Task Service
- **Fan-out**: Each task event is broadcast to all interested services

### Reminder Events
- **Event Producers**: Notification Service (when reminder time arrives)
- **Events**: reminder-triggered
- **Consumers**: Notification Service (to send actual notification)
- **Fan-out**: Reminder events trigger notification delivery

### Real-Time Update Events
- **Event Producers**: Task Domain Service, Recurring Task Service
- **Events**: task-changed, task-added, task-removed
- **Consumers**: Real-Time Sync Service
- **Fan-out**: Changes are broadcast to all connected clients for the affected user

## 4. Data Ownership & State

### Task State Ownership
- The Task Domain Service owns the primary task state and is the sole authority for task modifications
- All other services are read-only consumers of task data via events or Dapr state queries

### Read-Only Consumers
- Notification Service: Consumes task data to determine reminder details
- Recurring Task Service: Reads task recurrence rules to generate new occurrences
- Frontend Client: Displays task data received through real-time sync

### Operational vs Audit Data
- Operational data (tasks, user preferences) is managed by respective domain services
- Audit data is managed exclusively by the Audit Log Service with immutable storage
- Task deletion removes operational data but preserves audit records

### Eventual Consistency Rules
- Services must handle eventual consistency gracefully
- Eventual consistency windows are bounded by system SLAs (under 5 seconds)
- Services must be idempotent to handle duplicate events

## 5. Inter-Service Communication

### Asynchronous Events (Preferred)
- Used for all business events (task lifecycle, reminders, audits)
- Implemented through Dapr Pub/Sub building blocks
- Provides loose coupling and resilience to service failures

### Synchronous Service Invocation (Limited Use)
- Used only for essential coordination that cannot be event-driven
- Implemented through Dapr Service Invocation
- Applied sparingly and only when immediate response is required

### Failure Handling
- Services must implement circuit breaker patterns
- Retry mechanisms with exponential backoff
- Graceful degradation when dependent services are unavailable

## 6. Scheduling & Time-Based Behavior

### Exact-Time Reminders
- Conceptually handled through Dapr Bindings or Jobs API
- Notification Service registers time-based triggers with Dapr
- No application-level polling required

### Recurring Task Generation
- Triggered by task-completed events for recurring tasks
- Recurring Task Service processes events and generates new occurrences
- Uses Dapr's scheduling capabilities to avoid application-level timers

### Polling Avoidance
- All time-based operations use Dapr's scheduling features
- Event-driven architecture eliminates need for application-level polling
- Services react to events rather than actively checking for changes

## 7. Real-Time Synchronization Strategy

### Client Connection Management
- Real-Time Sync Service manages WebSocket connections
- Connections are authenticated and associated with specific users
- Connection state is maintained separately from task state

### Update Propagation
- Task Domain Service emits change events
- Real-Time Sync Service receives events and broadcasts to relevant clients
- Updates are sent to all connected clients for the affected user

### Failure Isolation
- Connection failures don't affect task operations
- Task operations continue even if real-time sync is temporarily unavailable
- Clients reconnect automatically and receive latest state

## 8. Deployment Model

### Local vs Cloud Parity
- Same Docker containers deployed locally and in cloud
- Dapr handles infrastructure abstraction across environments
- Configuration differences managed through Kubernetes ConfigMaps/Secrets

### Configuration Management
- Environment-specific settings in Kubernetes ConfigMaps/Secrets
- No code changes between environments
- Feature flags managed through configuration

### Stateless Services
- All services designed to be stateless
- Persistent state managed through Dapr State Building Blocks
- Services can be scaled horizontally without shared state concerns

## 9. Cross-Cutting Concerns

### Security Boundaries
- Each service operates with minimal required permissions
- Network policies restrict inter-service communication to necessary connections
- Secrets accessed only through Dapr Secret APIs

### Observability Expectations
- Structured logging with consistent field formats across all services
- Correlation IDs maintained across service boundaries for distributed tracing
- Metrics collected for performance and health monitoring

### Reliability Patterns
- All event processing must be idempotent to handle duplicates
- Services implement retry logic with exponential backoff
- Circuit breakers protect against cascading failures