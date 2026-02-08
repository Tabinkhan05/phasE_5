/**
 * AuditLog Entity Model
 * [Task]: T095
 * [From]: speckit.specify §7, speckit.plan §2.5
 */

class AuditLog {
  constructor({
    id,
    userId,
    taskId,
    action,
    previousState,
    newState,
    metadata = {}
  }) {
    this.id = id;
    this.userId = userId;
    this.taskId = taskId;
    this.action = action;
    this.timestamp = new Date().toISOString();
    this.previousState = previousState;
    this.newState = newState;
    this.metadata = {
      source: metadata.source || 'system',
      clientInfo: metadata.clientInfo || {}
    };

    this.validate();
  }

  validate() {
    if (!this.userId) {
      throw new Error('userId is required');
    }
    if (!this.action || !['created', 'updated', 'completed', 'deleted', 'reopened'].includes(this.action)) {
      throw new Error('action must be one of: created, updated, completed, deleted, reopened');
    }
    if (this.taskId && typeof this.taskId !== 'string') {
      throw new Error('taskId must be a string if provided');
    }
  }

  // This is an immutable record, so no update methods
  // Once created, the audit log entry cannot be modified

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      taskId: this.taskId,
      action: this.action,
      timestamp: this.timestamp,
      previousState: this.previousState,
      newState: this.newState,
      metadata: this.metadata
    };
  }
}

module.exports = AuditLog;