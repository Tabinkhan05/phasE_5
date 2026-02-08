/**
 * RecurringTaskPattern Entity Model
 * [Task]: T085
 * [From]: speckit.specify §4.2, speckit.plan §2.3
 */

class RecurringTaskPattern {
  constructor({
    id,
    userId,
    baseTaskTemplate,
    recurrenceRule,
    isActive = true
  }) {
    this.id = id;
    this.userId = userId;
    this.baseTaskTemplate = {
      description: baseTaskTemplate.description,
      priority: baseTaskTemplate.priority || 'medium',
      tags: baseTaskTemplate.tags || []
    };
    this.recurrenceRule = this.validateRecurrenceRule(recurrenceRule);
    this.isActive = isActive;
    this.nextOccurrenceDue = this.calculateNextOccurrence();
    this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();

    this.validate();
  }

  validate() {
    if (!this.userId) {
      throw new Error('userId is required');
    }
    if (!this.baseTaskTemplate.description) {
      throw new Error('baseTaskTemplate must include a description');
    }
    if (!['low', 'medium', 'high'].includes(this.baseTaskTemplate.priority)) {
      throw new Error('baseTaskTemplate.priority must be one of: low, medium, high');
    }
    if (!this.recurrenceRule) {
      throw new Error('recurrenceRule is required');
    }
    if (this.nextOccurrenceDue && new Date(this.nextOccurrenceDue) < new Date() && this.isActive) {
      throw new Error('nextOccurrenceDue must be in the future when pattern is active');
    }
  }

  validateRecurrenceRule(rule) {
    if (!rule.type || !['daily', 'weekly', 'monthly', 'yearly'].includes(rule.type)) {
      throw new Error('recurrenceRule.type must be one of: daily, weekly, monthly, yearly');
    }
    if (rule.interval && typeof rule.interval !== 'number') {
      throw new Error('recurrenceRule.interval must be a number');
    }
    if (rule.dayOfWeek) {
      const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      if (Array.isArray(rule.dayOfWeek)) {
        rule.dayOfWeek.forEach(day => {
          if (!validDays.includes(day.toLowerCase())) {
            throw new Error(`Invalid day of week: ${day}. Must be one of: ${validDays.join(', ')}`);
          }
        });
      } else {
        throw new Error('recurrenceRule.dayOfWeek must be an array of days');
      }
    }
    if (rule.dayOfMonth && (typeof rule.dayOfMonth !== 'number' || rule.dayOfMonth < 1 || rule.dayOfMonth > 31)) {
      throw new Error('recurrenceRule.dayOfMonth must be a number between 1 and 31');
    }
    if (rule.occurrenceCount && typeof rule.occurrenceCount !== 'number') {
      throw new Error('recurrenceRule.occurrenceCount must be a number');
    }
    if (rule.endDate && new Date(rule.endDate) < new Date()) {
      throw new Error('recurrenceRule.endDate must be in the future');
    }
    if (!rule.occurrenceCount && !rule.endDate) {
      throw new Error('Either occurrenceCount or endDate must be specified in recurrenceRule');
    }

    return rule;
  }

  calculateNextOccurrence() {
    // This is a simplified calculation - in a real implementation, 
    // this would be more complex based on the recurrence rule
    const now = new Date();
    let nextDate = new Date(now);

    switch (this.recurrenceRule.type) {
      case 'daily':
        nextDate.setDate(nextDate.getDate() + (this.recurrenceRule.interval || 1));
        break;
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + (7 * (this.recurrenceRule.interval || 1)));
        break;
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + (this.recurrenceRule.interval || 1));
        break;
      case 'yearly':
        nextDate.setFullYear(nextDate.getFullYear() + (this.recurrenceRule.interval || 1));
        break;
    }

    return nextDate.toISOString();
  }

  deactivate() {
    this.isActive = false;
    this.updatedAt = new Date().toISOString();
  }

  activate() {
    this.isActive = true;
    this.nextOccurrenceDue = this.calculateNextOccurrence();
    this.updatedAt = new Date().toISOString();
  }

  updateRecurrenceRule(newRule) {
    this.recurrenceRule = this.validateRecurrenceRule(newRule);
    this.nextOccurrenceDue = this.calculateNextOccurrence();
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      baseTaskTemplate: this.baseTaskTemplate,
      recurrenceRule: this.recurrenceRule,
      isActive: this.isActive,
      nextOccurrenceDue: this.nextOccurrenceDue,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = RecurringTaskPattern;