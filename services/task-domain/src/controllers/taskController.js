/**
 * Task Controller
 * Handles HTTP requests for task operations
 * [Task]: T019
 * [From]: speckit.specify §1.1, speckit.plan §2.3
 */

const TaskService = require('../services/taskService');
const TaskValidator = require('../utils/taskValidator');
const { Logger } = require('../../../shared/lib/utils');

class TaskController {
  constructor() {
    this.taskService = new TaskService();
  }

  /**
   * Creates a new task
   * POST /api/tasks
   */
  async createTask(req, res) {
    try {
      Logger.info('Received request to create task', { body: req.body });

      // Validate the incoming task data
      TaskValidator.validateTaskCreation(req.body);

      // Create the task
      const task = await this.taskService.createTask(req.body);

      Logger.info('Task created successfully', { taskId: task.id });

      // Send success response
      res.status(201).json(task.toJSON());
    } catch (error) {
      Logger.error('Error in createTask controller', { error: error.message });
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Gets a task by ID
   * GET /api/tasks/:taskId
   */
  async getTask(req, res) {
    try {
      const { taskId } = req.params;
      Logger.info('Received request to get task', { taskId });

      const task = await this.taskService.getTask(taskId);

      if (!task) {
        Logger.warn('Task not found', { taskId });
        return res.status(404).json({ error: 'Task not found' });
      }

      Logger.info('Task retrieved successfully', { taskId });
      res.status(200).json(task.toJSON());
    } catch (error) {
      Logger.error('Error in getTask controller', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Updates an existing task
   * PUT /api/tasks/:taskId
   */
  async updateTask(req, res) {
    try {
      const { taskId } = req.params;
      const updateData = req.body;
      Logger.info('Received request to update task', { taskId, updateData });

      // Validate the update data
      TaskValidator.validateTaskUpdate(updateData);

      const task = await this.taskService.updateTask(taskId, updateData);

      Logger.info('Task updated successfully', { taskId });
      res.status(200).json(task.toJSON());
    } catch (error) {
      Logger.error('Error in updateTask controller', { error: error.message });
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Marks a task as completed
   * PUT /api/tasks/:taskId/complete
   */
  async completeTask(req, res) {
    try {
      const { taskId } = req.params;
      Logger.info('Received request to complete task', { taskId });

      const task = await this.taskService.completeTask(taskId);

      Logger.info('Task completed successfully', { taskId });
      res.status(200).json(task.toJSON());
    } catch (error) {
      Logger.error('Error in completeTask controller', { error: error.message });
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Deletes a task
   * DELETE /api/tasks/:taskId
   */
  async deleteTask(req, res) {
    try {
      const { taskId } = req.params;
      Logger.info('Received request to delete task', { taskId });

      const result = await this.taskService.deleteTask(taskId);

      if (result) {
        Logger.info('Task deleted successfully', { taskId });
        res.status(204).send(); // No content
      } else {
        res.status(404).json({ error: 'Task not found' });
      }
    } catch (error) {
      Logger.error('Error in deleteTask controller', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Lists tasks for a user
   * GET /api/tasks
   */
  async listTasks(req, res) {
    try {
      const { userId, status, priority, tag, dueBefore, dueAfter, sort, order, page = 1, limit = 20 } = req.query;
      Logger.info('Received request to list tasks', { userId, filters: { status, priority, tag, dueBefore, dueAfter, sort, order, page, limit } });

      if (!userId) {
        return res.status(400).json({ error: 'userId is required' });
      }

      const filters = {
        status,
        priority,
        tag,
        dueBefore,
        dueAfter,
        sort,
        order,
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const tasks = await this.taskService.listTasks(userId, filters);

      Logger.info('Tasks listed successfully', { userId, count: tasks.length });
      res.status(200).json({
        tasks: tasks.map(task => task.toJSON()),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: tasks.length, // In a real implementation, this would come from the service
          pages: Math.ceil(tasks.length / parseInt(limit))
        }
      });
    } catch (error) {
      Logger.error('Error in listTasks controller', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = TaskController;