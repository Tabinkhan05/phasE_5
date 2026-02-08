/**
 * Chat Processing Controller
 * Handles natural language processing for chat commands
 * [Task]: T020
 * [From]: speckit.specify §3.1, speckit.plan §2.2
 */

const { Logger } = require('../../../shared/lib/utils');

class ChatController {
  constructor() {
    // In a real implementation, we would initialize NLP models here
    // For this example, we'll use simple pattern matching
  }

  /**
   * Processes a natural language command from the user
   * POST /api/chat/process
   */
  async processChatCommand(req, res) {
    try {
      const { userId, message, clientId } = req.body;
      Logger.info('Received chat command', { userId, message, clientId });

      if (!userId) {
        return res.status(400).json({ error: 'userId is required' });
      }

      if (!message) {
        return res.status(400).json({ error: 'message is required' });
      }

      // Parse the command and determine the action
      const parsedCommand = this.parseCommand(message);
      
      Logger.info('Parsed command', { userId, message, parsedCommand });

      // Respond based on the parsed command
      const response = await this.executeCommand(userId, parsedCommand);

      Logger.info('Command executed successfully', { userId, response });

      res.status(200).json(response);
    } catch (error) {
      Logger.error('Error processing chat command', { error: error.message });
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Parses a natural language command
   * @param {string} message - The user's message
   * @returns {Object} The parsed command with action and parameters
   */
  parseCommand(message) {
    // Convert to lowercase for easier matching
    const lowerMsg = message.toLowerCase().trim();

    // Regular expressions for different command types
    const patterns = {
      // Task creation patterns
      create: [
        /^add\s+(.+?)\s+to\s+my\s+tasks?$/,
        /^create\s+a?\s+task\s+to\s+(.+)$/,
        /^(?:add|create)\s+(.+)$/,
        /^remind\s+me\s+to\s+(.+?)(?:\s+on\s+(.+)|\s+tomorrow|\s+in\s+(\d+)\s*(hours?|days?|weeks?|months?))?$/,
      ],
      
      // Task completion patterns
      complete: [
        /^complete\s+(?:task\s+)?(#?\d+|the\s+.+?)$/,
        /^finish\s+(?:task\s+)?(#?\d+|the\s+.+?)$/,
        /^mark\s+(?:task\s+)?(#?\d+|the\s+.+?)\s+as\s+complete$/,
        /^done\s+with\s+(?:task\s+)?(#?\d+|the\s+.+?)$/,
      ],
      
      // Task viewing patterns
      view: [
        /^show\s+(?:me\s+)?my\s+tasks?$/,
        /^list\s+my\s+tasks?$/,
        /^what\s+are\s+my\s+tasks?$/,
        /^view\s+my\s+tasks?$/,
        /^display\s+my\s+tasks?$/
      ],
      
      // Task deletion patterns
      delete: [
        /^delete\s+(?:task\s+)?(#?\d+|the\s+.+?)$/,
        /^remove\s+(?:task\s+)?(#?\d+|the\s+.+?)$/,
        /^cancel\s+(?:task\s+)?(#?\d+|the\s+.+?)$/,
      ],
      
      // Task update patterns
      update: [
        /^change\s+(?:task\s+)?(#?\d+|the\s+.+?)\s+(.+)$/,
        /^update\s+(?:task\s+)?(#?\d+|the\s+.+?)\s+(.+)$/,
        /^modify\s+(?:task\s+)?(#?\d+|the\s+.+?)\s+(.+)$/,
      ],
      
      // Search patterns
      search: [
        /^find\s+(?:tasks?\s+)?(?:about|containing|with)\s+(.+)$/,
        /^search\s+for\s+(.+)$/,
        /^look\s+for\s+(.+)$/,
      ],
      
      // Help patterns
      help: [
        /^help$/,
        /^what\s+can\s+i\s+do$/,
        /^commands$/,
        /^options$/,
      ]
    };

    // Match against patterns
    for (const [action, regexList] of Object.entries(patterns)) {
      for (const regex of regexList) {
        const match = lowerMsg.match(regex);
        if (match) {
          // Extract parameters based on the matched pattern
          const params = match.slice(1).filter(param => param !== undefined);
          
          return {
            action,
            params,
            originalMessage: message
          };
        }
      }
    }

    // If no pattern matches, treat as a general task creation
    return {
      action: 'create',
      params: [message],
      originalMessage: message
    };
  }

  /**
   * Executes a parsed command
   * @param {string} userId - The ID of the user
   * @param {Object} command - The parsed command
   * @returns {Object} The response to the user
   */
  async executeCommand(userId, command) {
    // In a real implementation, we would call the appropriate service
    // based on the command action. For this example, we'll return a mock response.
    
    switch (command.action) {
      case 'create':
        return this.handleCreateTask(userId, command);
      case 'complete':
        return this.handleCompleteTask(userId, command);
      case 'view':
        return this.handleViewTasks(userId, command);
      case 'delete':
        return this.handleDeleteTask(userId, command);
      case 'update':
        return this.handleUpdateTask(userId, command);
      case 'search':
        return this.handleSearchTasks(userId, command);
      case 'help':
        return this.handleHelp(command);
      default:
        return {
          response: `I didn't understand that command. Try saying something like "Add buy groceries to my tasks".`,
          actions: []
        };
    }
  }

  /**
   * Handles task creation commands
   * @param {string} userId - The ID of the user
   * @param {Object} command - The parsed command
   * @returns {Object} The response to the user
   */
  async handleCreateTask(userId, command) {
    // Extract task description from command parameters
    const taskDescription = command.params[0] || 'Untitled task';
    
    // In a real implementation, we would call the task service to create the task
    // For this example, we'll return a mock response
    
    // Mock task creation response
    const taskId = Math.floor(Math.random() * 10000).toString(); // Random ID for demo
    
    return {
      response: `I've created a task for you: "${taskDescription}". Task ID: ${taskId}`,
      actions: [{
        type: 'create-task',
        taskId,
        taskData: {
          userId,
          description: taskDescription,
          status: 'pending',
          createdAt: new Date().toISOString()
        }
      }]
    };
  }

  /**
   * Handles task completion commands
   * @param {string} userId - The ID of the user
   * @param {Object} command - The parsed command
   * @returns {Object} The response to the user
   */
  async handleCompleteTask(userId, command) {
    // Extract task identifier from command parameters
    const taskIdentifier = command.params[0] || '';
    
    // In a real implementation, we would call the task service to complete the task
    // For this example, we'll return a mock response
    
    return {
      response: `I've marked the task "${taskIdentifier}" as completed.`,
      actions: [{
        type: 'complete-task',
        taskId: taskIdentifier.replace('#', ''),
      }]
    };
  }

  /**
   * Handles task viewing commands
   * @param {string} userId - The ID of the user
   * @param {Object} command - The parsed command
   * @returns {Object} The response to the user
   */
  async handleViewTasks(userId, command) {
    // In a real implementation, we would call the task service to get tasks
    // For this example, we'll return a mock response
    
    return {
      response: `You have 3 pending tasks:\n1. Buy groceries\n2. Call mom\n3. Finish report`,
      actions: [{
        type: 'list-tasks',
        userId
      }]
    };
  }

  /**
   * Handles task deletion commands
   * @param {string} userId - The ID of the user
   * @param {Object} command - The parsed command
   * @returns {Object} The response to the user
   */
  async handleDeleteTask(userId, command) {
    // Extract task identifier from command parameters
    const taskIdentifier = command.params[0] || '';
    
    // In a real implementation, we would call the task service to delete the task
    // For this example, we'll return a mock response
    
    return {
      response: `I've deleted the task "${taskIdentifier}".`,
      actions: [{
        type: 'delete-task',
        taskId: taskIdentifier.replace('#', ''),
      }]
    };
  }

  /**
   * Handles task update commands
   * @param {string} userId - The ID of the user
   * @param {Object} command - The parsed command
   * @returns {Object} The response to the user
   */
  async handleUpdateTask(userId, command) {
    // Extract task identifier and update details from command parameters
    const taskIdentifier = command.params[0] || '';
    const updateDetails = command.params[1] || '';
    
    // In a real implementation, we would call the task service to update the task
    // For this example, we'll return a mock response
    
    return {
      response: `I've updated the task "${taskIdentifier}" with: ${updateDetails}`,
      actions: [{
        type: 'update-task',
        taskId: taskIdentifier.replace('#', ''),
        updateData: { description: updateDetails }
      }]
    };
  }

  /**
   * Handles task search commands
   * @param {string} userId - The ID of the user
   * @param {Object} command - The parsed command
   * @returns {Object} The response to the user
   */
  async handleSearchTasks(userId, command) {
    // Extract search query from command parameters
    const searchQuery = command.params[0] || '';
    
    // In a real implementation, we would call the task service to search tasks
    // For this example, we'll return a mock response
    
    return {
      response: `I found 2 tasks matching "${searchQuery}":\n1. Meeting with team\n2. Prepare presentation`,
      actions: [{
        type: 'search-tasks',
        userId,
        query: searchQuery
      }]
    };
  }

  /**
   * Handles help commands
   * @param {Object} command - The parsed command
   * @returns {Object} The response to the user
   */
  async handleHelp(command) {
    const helpText = `
Available commands:
- "Add [task description] to my tasks" - Create a new task
- "Show me my tasks" - View your tasks
- "Complete task #[id]" - Mark a task as completed
- "Delete task #[id]" - Remove a task
- "Update task #[id] [changes]" - Modify a task
- "Find tasks about [query]" - Search for tasks
- "Help" - Show this help message
    `;
    
    return {
      response: helpText,
      actions: []
    };
  }
}

module.exports = ChatController;