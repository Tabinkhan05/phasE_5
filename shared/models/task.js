/**
 * Task Entity Model
 * [Task]: T013
 * [From]: speckit.specify §5.1, speckit.plan §2.3
 */

class Task {
  constructor({
    id,
    userId,
    description,
    status = 'pending',
    dueDate,
    priority = 'medium',
    tags = [],
    recurrenceRule,
    completedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.description = description;
    this.status = status;
    this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
    this.dueDate = dueDate;
    this.priority = priority;
    this.tags = tags;
    this.recurrenceRule = recurrenceRule;
    this.completedAt = completedAt;

    this.validate();
  }

  validate() {
    if (!this.userId) {
      throw new Error('userId is required');
    }
    if (!this.description || this.description.trim() === '') {
      throw new Error('description cannot be empty');
    }
    if (!['low', 'medium', 'high'].includes(this.priority)) {
      throw new Error('priority must be one of: low, medium, high');
    }
    if (!['pending', 'in-progress', 'completed', 'cancelled'].includes(this.status)) {
      throw new Error('status must be one of: pending, in-progress, completed, cancelled');
    }
    if (this.dueDate && new Date(this.dueDate) < new Date()) {
      throw new Error('dueDate must be in the future');
    }
    if (this.recurrenceRule) {
      this.validateRecurrenceRule(this.recurrenceRule);
    }
  }

  validateRecurrenceRule(rule) {
    if (!rule.type || !['daily', 'weekly', 'monthly', 'yearly'].includes(rule.type)) {
      throw new Error('recurrenceRule.type must be one of: daily, weekly, monthly, yearly');
    }
    if (rule.interval && typeof rule.interval !== 'number') {
      throw new Error('recurrenceRule.interval must be a number');
    }
    if (rule.endDate && new Date(rule.endDate) < new Date()) {
      throw new Error('recurrenceRule.endDate must be in the future');
    }
  }

  updateStatus(newStatus) {
    const validTransitions = {
      'pending': ['in-progress', 'completed', 'cancelled'],
      'in-progress': ['pending', 'completed', 'cancelled'],
      'completed': ['pending'],
      'cancelled': []
    };

    if (!validTransitions[this.status] || !validTransitions[this.status].includes(newStatus)) {
      throw new Error(`Invalid status transition: ${this.status} -> ${newStatus}`);
    }

    this.status = newStatus;
    this.updatedAt = new Date().toISOString();

    if (newStatus === 'completed') {
      this.completedAt = new Date().toISOString();
    } else if (newStatus !== 'completed') {
      this.completedAt = null;
    }
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      description: this.description,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      dueDate: this.dueDate,
      priority: this.priority,
      tags: this.tags,
      recurrenceRule: this.recurrenceRule,
      completedAt: this.completedAt
    };
  }
}

module.exports = Task;