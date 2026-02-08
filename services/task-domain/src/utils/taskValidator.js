/**
 * Task Validation Module
 * Implements validation logic for task creation and updates
 * [Task]: T017
 * [From]: speckit.specify §5.1, speckit.plan §2.3
 */

class TaskValidator {
  /**
   * Validates task creation data
   * @param {Object} taskData - The task data to validate
   * @throws {Error} If validation fails
   */
  static validateTaskCreation(taskData) {
    if (!taskData) {
      throw new Error('Task data is required');
    }

    // Validate required fields
    if (!taskData.userId) {
      throw new Error('userId is required');
    }

    if (!taskData.description || taskData.description.trim() === '') {
      throw new Error('description cannot be empty');
    }

    // Validate optional fields if provided
    if (taskData.priority && !['low', 'medium', 'high'].includes(taskData.priority)) {
      throw new Error('priority must be one of: low, medium, high');
    }

    if (taskData.status && !['pending', 'in-progress', 'completed', 'cancelled'].includes(taskData.status)) {
      throw new Error('status must be one of: pending, in-progress, completed, cancelled');
    }

    if (taskData.dueDate) {
      const dueDate = new Date(taskData.dueDate);
      if (isNaN(dueDate.getTime())) {
        throw new Error('dueDate must be a valid date');
      }
      if (dueDate < new Date()) {
        throw new Error('dueDate must be in the future');
      }
    }

    if (taskData.tags && !Array.isArray(taskData.tags)) {
      throw new Error('tags must be an array');
    }

    if (taskData.recurrenceRule) {
      this.validateRecurrenceRule(taskData.recurrenceRule);
    }
  }

  /**
   * Validates task update data
   * @param {Object} updateData - The update data to validate
   * @throws {Error} If validation fails
   */
  static validateTaskUpdate(updateData) {
    if (!updateData) {
      throw new Error('Update data is required');
    }

    // Validate optional fields if provided
    if (updateData.description && updateData.description.trim() === '') {
      throw new Error('description cannot be empty');
    }

    if (updateData.priority && !['low', 'medium', 'high'].includes(updateData.priority)) {
      throw new Error('priority must be one of: low, medium, high');
    }

    if (updateData.status && !['pending', 'in-progress', 'completed', 'cancelled'].includes(updateData.status)) {
      throw new Error('status must be one of: pending, in-progress, completed, cancelled');
    }

    if (updateData.dueDate) {
      const dueDate = new Date(updateData.dueDate);
      if (isNaN(dueDate.getTime())) {
        throw new Error('dueDate must be a valid date');
      }
      if (dueDate < new Date()) {
        throw new Error('dueDate must be in the future');
      }
    }

    if (updateData.tags && !Array.isArray(updateData.tags)) {
      throw new Error('tags must be an array');
    }

    if (updateData.recurrenceRule) {
      this.validateRecurrenceRule(updateData.recurrenceRule);
    }
  }

  /**
   * Validates recurrence rule
   * @param {Object} rule - The recurrence rule to validate
   * @throws {Error} If validation fails
   */
  static validateRecurrenceRule(rule) {
    if (!rule) {
      throw new Error('Recurrence rule is required');
    }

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

    if (rule.endDate) {
      const endDate = new Date(rule.endDate);
      if (isNaN(endDate.getTime())) {
        throw new Error('recurrenceRule.endDate must be a valid date');
      }
      if (endDate < new Date()) {
        throw new Error('recurrenceRule.endDate must be in the future');
      }
    }

    if (!rule.occurrenceCount && !rule.endDate) {
      throw new Error('Either occurrenceCount or endDate must be specified in recurrenceRule');
    }
  }

  /**
   * Validates task completion
   * @param {Object} task - The task to validate for completion
   * @throws {Error} If validation fails
   */
  static validateTaskCompletion(task) {
    if (!task) {
      throw new Error('Task is required for completion validation');
    }

    if (task.status === 'completed') {
      throw new Error('Task is already completed');
    }

    if (task.status === 'cancelled') {
      throw new Error('Cannot complete a cancelled task');
    }
  }
}

module.exports = TaskValidator;