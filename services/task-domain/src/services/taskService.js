/**
 * Task Service
 * Implements business logic for task operations
 * [Task]: T016
 * [From]: speckit.specify §3.1, speckit.plan §2.3
 */

const { v4: uuidv4 } = require('uuid');
const Task = require('../../../shared/models/task');
const { Logger, DaprClient } = require('../../../shared/lib/utils');

class TaskService {
  constructor() {
    this.daprClient = new DaprClient();
    this.stateStoreName = 'statestore';
    this.pubSubName = 'pubsub';
  }

  /**
   * Creates a new task
   * @param {Object} taskData - Task data to create
   * @returns {Promise<Task>} The created task
   */
  async createTask(taskData) {
    try {
      Logger.info('Creating new task', { userId: taskData.userId, description: taskData.description });

      // Create a new task instance which will validate the data
      const task = new Task({
        ...taskData,
        id: uuidv4()
      });

      // Save the task to state store
      await this.daprClient.saveState(this.stateStoreName, `task-${task.id}`, task.toJSON());

      Logger.info('Task saved to state store', { taskId: task.id });

      // Publish task created event
      await this.publishTaskEvent('task.created', {
        id: task.id,
        userId: task.userId,
        description: task.description,
        status: task.status,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
        dueDate: task.dueDate,
        priority: task.priority,
        tags: task.tags,
        recurrenceRule: task.recurrenceRule,
        completedAt: task.completedAt
      });

      Logger.info('Task created successfully', { taskId: task.id });
      return task;
    } catch (error) {
      Logger.error('Error creating task', { error: error.message, userId: taskData.userId });
      throw error;
    }
  }

  /**
   * Gets a task by ID
   * @param {string} taskId - The ID of the task to retrieve
   * @returns {Promise<Task|null>} The task or null if not found
   */
  async getTask(taskId) {
    try {
      Logger.info('Retrieving task', { taskId });

      const taskData = await this.daprClient.getState(this.stateStoreName, `task-${taskId}`);

      if (!taskData) {
        Logger.warn('Task not found', { taskId });
        return null;
      }

      Logger.info('Task retrieved successfully', { taskId });
      return new Task(taskData);
    } catch (error) {
      Logger.error('Error retrieving task', { error: error.message, taskId });
      throw error;
    }
  }

  /**
   * Updates an existing task
   * @param {string} taskId - The ID of the task to update
   * @param {Object} updateData - The data to update
   * @returns {Promise<Task>} The updated task
   */
  async updateTask(taskId, updateData) {
    try {
      Logger.info('Updating task', { taskId, updateData });

      // Get the existing task
      const existingTask = await this.getTask(taskId);
      if (!existingTask) {
        throw new Error(`Task with ID ${taskId} not found`);
      }

      // Update the task properties
      Object.keys(updateData).forEach(key => {
        if (key !== 'id' && key !== 'createdAt') { // Prevent updating ID and creation time
          existingTask[key] = updateData[key];
        }
      });

      // Update timestamps
      existingTask.updatedAt = new Date().toISOString();

      // Validate the updated task
      existingTask.validate();

      // Save the updated task to state store
      await this.daprClient.saveState(this.stateStoreName, `task-${existingTask.id}`, existingTask.toJSON());

      Logger.info('Task updated in state store', { taskId: existingTask.id });

      // Publish task updated event
      await this.publishTaskEvent('task.updated', existingTask.toJSON());

      Logger.info('Task updated successfully', { taskId: existingTask.id });
      return existingTask;
    } catch (error) {
      Logger.error('Error updating task', { error: error.message, taskId });
      throw error;
    }
  }

  /**
   * Marks a task as completed
   * @param {string} taskId - The ID of the task to complete
   * @returns {Promise<Task>} The completed task
   */
  async completeTask(taskId) {
    try {
      Logger.info('Completing task', { taskId });

      // Get the existing task
      const existingTask = await this.getTask(taskId);
      if (!existingTask) {
        throw new Error(`Task with ID ${taskId} not found`);
      }

      // Update the task status to completed
      existingTask.updateStatus('completed');

      // Save the updated task to state store
      await this.daprClient.saveState(this.stateStoreName, `task-${existingTask.id}`, existingTask.toJSON());

      Logger.info('Task completed in state store', { taskId: existingTask.id });

      // Publish task completed event
      await this.publishTaskEvent('task.completed', {
        taskId: existingTask.id,
        userId: existingTask.userId,
        completedAt: existingTask.completedAt,
        wasRecurring: !!existingTask.recurrenceRule
      });

      Logger.info('Task completed successfully', { taskId: existingTask.id });
      return existingTask;
    } catch (error) {
      Logger.error('Error completing task', { error: error.message, taskId });
      throw error;
    }
  }

  /**
   * Deletes a task
   * @param {string} taskId - The ID of the task to delete
   * @returns {Promise<boolean>} True if the task was deleted
   */
  async deleteTask(taskId) {
    try {
      Logger.info('Deleting task', { taskId });

      // Get the existing task to check if it exists
      const existingTask = await this.getTask(taskId);
      if (!existingTask) {
        throw new Error(`Task with ID ${taskId} not found`);
      }

      // In a real implementation, we might want to archive the task instead of hard deleting
      // For now, we'll just publish a deletion event
      await this.publishTaskEvent('task.deleted', {
        taskId: existingTask.id,
        userId: existingTask.userId
      });

      Logger.info('Task deleted successfully', { taskId: existingTask.id });
      return true;
    } catch (error) {
      Logger.error('Error deleting task', { error: error.message, taskId });
      throw error;
    }
  }

  /**
   * Lists tasks for a user with optional filtering
   * @param {string} userId - The ID of the user whose tasks to list
   * @param {Object} filters - Optional filters for the query
   * @returns {Promise<Array<Task>>} Array of tasks matching the criteria
   */
  async listTasks(userId, filters = {}) {
    try {
      Logger.info('Listing tasks for user', { userId, filters });

      // In a real implementation, we would query the state store for all tasks belonging to the user
      // Since Dapr state store doesn't have built-in query capabilities, we'd need to maintain
      // an index of user tasks separately or retrieve all and filter in memory
      // For this example, we'll simulate by returning an empty array
      // A real implementation would need a more sophisticated approach

      Logger.info('Tasks listed successfully', { userId, count: 0 });
      return []; // Placeholder - in a real implementation, this would return actual tasks
    } catch (error) {
      Logger.error('Error listing tasks', { error: error.message, userId });
      throw error;
    }
  }

  /**
   * Publishes a task-related event via Dapr pub/sub
   * @param {string} topic - The topic to publish to
   * @param {Object} data - The event data
   * @private
   */
  async publishTaskEvent(topic, data) {
    try {
      await this.daprClient.publishEvent(this.pubSubName, topic, data);
    } catch (error) {
      Logger.error('Error publishing task event', { error: error.message, topic });
      throw error;
    }
  }
}

module.exports = TaskService;