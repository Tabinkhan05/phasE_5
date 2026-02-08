/**
 * Reminder Entity Model
 * [Task]: T075
 * [From]: speckit.specify §4.1, speckit.plan §2.4
 */

class Reminder {
  constructor({
    id,
    taskId,
    userId,
    scheduledTime,
    deliveryMethod = 'push',
    status = 'scheduled'
  }) {
    this.id = id;
    this.taskId = taskId;
    this.userId = userId;
    this.scheduledTime = scheduledTime;
    this.deliveryMethod = deliveryMethod;
    this.status = status;
    this.createdAt = new Date().toISOString();
    this.deliveredAt = null;

    this.validate();
  }

  validate() {
    if (!this.taskId) {
      throw new Error('taskId is required');
    }
    if (!this.userId) {
      throw new Error('userId is required');
    }
    if (!this.scheduledTime || new Date(this.scheduledTime) < new Date()) {
      throw new Error('scheduledTime must be in the future');
    }
    if (!['email', 'push', 'sms'].includes(this.deliveryMethod)) {
      throw new Error('deliveryMethod must be one of: email, push, sms');
    }
    if (!['scheduled', 'delivered', 'failed'].includes(this.status)) {
      throw new Error('status must be one of: scheduled, delivered, failed');
    }
  }

  markDelivered() {
    this.status = 'delivered';
    this.deliveredAt = new Date().toISOString();
  }

  markFailed() {
    this.status = 'failed';
  }

  updateDeliveryMethod(newMethod) {
    if (!['email', 'push', 'sms'].includes(newMethod)) {
      throw new Error('deliveryMethod must be one of: email, push, sms');
    }
    this.deliveryMethod = newMethod;
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      taskId: this.taskId,
      userId: this.userId,
      scheduledTime: this.scheduledTime,
      deliveryMethod: this.deliveryMethod,
      status: this.status,
      createdAt: this.createdAt,
      deliveredAt: this.deliveredAt
    };
  }
}

module.exports = Reminder;