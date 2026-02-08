# Data Model: Todo Chatbot Platform

## 1. Task Entity

**Description**: Represents a user's to-do item with properties like description, status, due date, priority, tags, and recurrence rules.

**Fields**:
- `id` (string): Unique identifier for the task
- `userId` (string): Identifier of the user who owns the task
- `description` (string): The text description of the task
- `status` (enum): Task status - "pending", "in-progress", "completed", "cancelled"
- `createdAt` (timestamp): When the task was created
- `updatedAt` (timestamp): When the task was last updated
- `dueDate` (timestamp, optional): When the task is due
- `priority` (enum): Task priority - "low", "medium", "high"
- `tags` (array of strings): User-defined tags associated with the task
- `recurrenceRule` (object, optional): Defines recurrence pattern if task repeats
  - `type` (enum): "daily", "weekly", "monthly", "yearly"
  - `interval` (integer): Interval between occurrences (e.g., every 2 weeks)
  - `endDate` (timestamp, optional): When recurrence stops
- `completedAt` (timestamp, optional): When the task was completed (if status is "completed")

**Validation Rules**:
- `userId` must match an existing user
- `description` must not be empty
- `priority` must be one of the allowed values
- `status` must be one of the allowed values
- `dueDate` must be in the future if provided
- `recurrenceRule` must be valid if provided

**State Transitions**:
- `pending` → `in-progress`: When user starts working on task
- `pending` → `completed`: When user completes task
- `in-progress` → `completed`: When user finishes task
- `in-progress` → `pending`: When user pauses task
- `completed` → `pending`: When user reopens task
- Any status → `cancelled`: When user cancels task

## 2. User Entity

**Description**: Represents an individual user account with associated tasks and preferences.

**Fields**:
- `id` (string): Unique identifier for the user
- `username` (string): User's unique username
- `email` (string): User's email address
- `preferences` (object): User preferences
  - `timezone` (string): User's timezone for scheduling
  - `notificationSettings` (object): Notification preferences
    - `email` (boolean): Whether to send email notifications
    - `push` (boolean): Whether to send push notifications
- `createdAt` (timestamp): When the user account was created
- `lastActiveAt` (timestamp): When the user was last active

**Validation Rules**:
- `username` must be unique
- `email` must be a valid email address
- `timezone` must be a valid IANA timezone

## 3. Reminder Entity

**Description**: Represents a scheduled notification tied to a task, with timing and delivery method.

**Fields**:
- `id` (string): Unique identifier for the reminder
- `taskId` (string): Reference to the task this reminder is for
- `userId` (string): Reference to the user who owns the task
- `scheduledTime` (timestamp): When the reminder should be delivered
- `deliveryMethod` (enum): How the reminder should be delivered - "email", "push", "sms"
- `status` (enum): Current status - "scheduled", "delivered", "failed"
- `createdAt` (timestamp): When the reminder was created
- `deliveredAt` (timestamp, optional): When the reminder was delivered (if status is "delivered")

**Validation Rules**:
- `taskId` must reference an existing task
- `userId` must match the task owner
- `scheduledTime` must be in the future
- `deliveryMethod` must be one of the allowed values
- `status` must be one of the allowed values

**State Transitions**:
- `scheduled` → `delivered`: When reminder is successfully delivered
- `scheduled` → `failed`: When reminder delivery fails permanently

## 4. AuditLog Entity

**Description**: Immutable record of all task-related actions performed by users.

**Fields**:
- `id` (string): Unique identifier for the audit log entry
- `userId` (string): User who performed the action
- `taskId` (string): Task that was affected (if applicable)
- `action` (enum): Type of action - "created", "updated", "completed", "deleted", "reopened"
- `timestamp` (timestamp): When the action occurred
- `previousState` (object, optional): Task state before the action
- `newState` (object, optional): Task state after the action
- `metadata` (object): Additional information about the action
  - `source` (string): How the action was initiated (e.g., "chat", "api", "scheduled")
  - `clientInfo` (object): Information about the client that initiated the action

**Validation Rules**:
- All fields are immutable after creation
- `userId` must match an existing user
- `taskId` must reference an existing task if provided
- `action` must be one of the allowed values
- `timestamp` must be current or past time

## 5. RecurringTaskPattern Entity

**Description**: Defines the pattern for recurring tasks, separate from individual task instances.

**Fields**:
- `id` (string): Unique identifier for the pattern
- `userId` (string): User who owns the recurring pattern
- `baseTaskTemplate` (object): Template for creating new task instances
  - `description` (string): Description template
  - `priority` (enum): Default priority for new instances
  - `tags` (array of strings): Default tags for new instances
- `recurrenceRule` (object): Defines the recurrence pattern
  - `type` (enum): "daily", "weekly", "monthly", "yearly"
  - `interval` (integer): Interval between occurrences
  - `dayOfWeek` (array of enums, optional): Days of week for weekly tasks
  - `dayOfMonth` (integer, optional): Day of month for monthly tasks
  - `occurrenceCount` (integer, optional): Max number of occurrences
  - `endDate` (timestamp, optional): When recurrence stops
- `isActive` (boolean): Whether the pattern is currently generating tasks
- `nextOccurrenceDue` (timestamp): When the next occurrence is due
- `createdAt` (timestamp): When the pattern was created
- `updatedAt` (timestamp): When the pattern was last updated

**Validation Rules**:
- `userId` must match an existing user
- `recurrenceRule` must be valid
- Either `occurrenceCount` or `endDate` must be specified
- `nextOccurrenceDue` must be in the future when active