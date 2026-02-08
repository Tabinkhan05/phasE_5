/**
 * Natural Language Processing Utilities
 * Implements enhanced NLP for task creation commands
 * [Task]: T018
 * [From]: speckit.specify §3.1, speckit.plan §2.2
 */

class NLPProcessor {
  constructor() {
    // Define patterns for extracting task details
    this.timePatterns = [
      /tomorrow/,
      /in\s+(\d+)\s+(minutes?|hours?|days?|weeks?|months?)/,
      /on\s+(\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?)/, // Date format
      /at\s+(\d{1,2}):(\d{2})(?:\s*(am|pm))?/, // Time format
      /(today|tonight|this\s+week|next\s+week|this\s+month|next\s+month)/
    ];
    
    this.priorityPatterns = {
      'high': /\b(highest|high|urgent|asap|important|critical)\b/i,
      'medium': /\b(medium|normal|regular)\b/i,
      'low': /\b(lowest|low|not\s+urgent|whenever)\b/i
    };
    
    this.tagPatterns = [
      /(?:with\s+)?(?:tags?|label|category):\s*([^,.]+)/gi,
      /(?:with\s+)?#(\w+)/g,
      /(?:tagged\s+as\s+|#)(\w+)/g
    ];
  }

  /**
   * Extracts task details from a natural language command
   * @param {string} message - The user's message
   * @returns {Object} Extracted task details
   */
  extractTaskDetails(message) {
    const details = {
      description: '',
      dueDate: null,
      priority: null,
      tags: [],
      recurrenceRule: null
    };

    // Clean the message
    let cleanMessage = message.trim();

    // Extract priority
    for (const [priority, pattern] of Object.entries(this.priorityPatterns)) {
      if (pattern.test(cleanMessage)) {
        details.priority = priority;
        // Remove priority indicators from message
        cleanMessage = cleanMessage.replace(pattern, '').trim();
      }
    }

    // Extract tags
    for (const tagPattern of this.tagPatterns) {
      let match;
      while ((match = tagPattern.exec(cleanMessage)) !== null) {
        const tag = match[1] ? match[1].toLowerCase() : '';
        if (tag) {
          details.tags.push(tag);
        }
      }
      // Remove tags from message
      cleanMessage = cleanMessage.replace(this.tagPatterns[0], '').replace(this.tagPatterns[1], '').replace(this.tagPatterns[2], '');
    }

    // Extract due date/time
    const timeMatch = this.extractDateTime(cleanMessage);
    if (timeMatch) {
      details.dueDate = timeMatch.date;
      // Remove time indicators from message
      cleanMessage = cleanMessage.replace(timeMatch.original, '').trim();
    }

    // Extract recurrence (simple pattern for this example)
    const recurrenceMatch = this.extractRecurrence(cleanMessage);
    if (recurrenceMatch) {
      details.recurrenceRule = recurrenceMatch.rule;
      // Remove recurrence indicators from message
      cleanMessage = cleanMessage.replace(recurrenceMatch.original, '').trim();
    }

    // The remaining text is the description
    details.description = cleanMessage.trim();

    return details;
  }

  /**
   * Extracts date and time from a message
   * @param {string} message - The message to parse
   * @returns {Object|null} Date object and original text if found
   */
  extractDateTime(message) {
    // Simple implementation - in a real system, this would be more sophisticated
    const today = new Date();
    
    // Check for "tomorrow"
    if (/tomorrow/i.test(message)) {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return {
        date: tomorrow.toISOString(),
        original: 'tomorrow'
      };
    }
    
    // Check for "in X hours/days"
    const timeMatch = message.match(/in\s+(\d+)\s+(minutes?|hours?|days?|weeks?|months?)/i);
    if (timeMatch) {
      const amount = parseInt(timeMatch[1]);
      const unit = timeMatch[2].toLowerCase();
      
      let date = new Date(today);
      switch (unit) {
        case 'minute':
        case 'minutes':
          date.setMinutes(date.getMinutes() + amount);
          break;
        case 'hour':
        case 'hours':
          date.setHours(date.getHours() + amount);
          break;
        case 'day':
        case 'days':
          date.setDate(date.getDate() + amount);
          break;
        case 'week':
        case 'weeks':
          date.setDate(date.getDate() + (amount * 7));
          break;
        case 'month':
        case 'months':
          date.setMonth(date.getMonth() + amount);
          break;
      }
      
      return {
        date: date.toISOString(),
        original: timeMatch[0]
      };
    }
    
    // Check for specific date
    const dateMatch = message.match(/\b(\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?)\b/);
    if (dateMatch) {
      // This is a simplified date parsing - in reality, you'd want more robust parsing
      const dateStr = dateMatch[1];
      const date = new Date(dateStr);
      
      if (!isNaN(date.getTime())) {
        return {
          date: date.toISOString(),
          original: dateMatch[0]
        };
      }
    }
    
    return null;
  }

  /**
   * Extracts recurrence pattern from a message
   * @param {string} message - The message to parse
   * @returns {Object|null} Recurrence rule and original text if found
   */
  extractRecurrence(message) {
    // Simple implementation for common recurrence patterns
    const patterns = [
      {
        regex: /\b(every\s+day|daily)\b/i,
        rule: { type: 'daily', interval: 1 }
      },
      {
        regex: /\b(every\s+week|weekly)\b/i,
        rule: { type: 'weekly', interval: 1 }
      },
      {
        regex: /\b(every\s+month|monthly)\b/i,
        rule: { type: 'monthly', interval: 1 }
      },
      {
        regex: /\b(every\s+other\s+week|biweekly)\b/i,
        rule: { type: 'weekly', interval: 2 }
      },
      {
        regex: /\b(every\s+(\d+)\s+days?)\b/i,
        rule: (match) => ({ type: 'daily', interval: parseInt(match[2]) })
      },
      {
        regex: /\b(every\s+(\d+)\s+weeks?)\b/i,
        rule: (match) => ({ type: 'weekly', interval: parseInt(match[2]) })
      },
      {
        regex: /\b(every\s+(\d+)\s+months?)\b/i,
        rule: (match) => ({ type: 'monthly', interval: parseInt(match[2]) })
      }
    ];

    for (const pattern of patterns) {
      const match = message.match(pattern.regex);
      if (match) {
        const rule = typeof pattern.rule === 'function' ? pattern.rule(match) : pattern.rule;
        return {
          rule,
          original: match[0]
        };
      }
    }

    return null;
  }

  /**
   * Processes a command to create a task with extracted details
   * @param {string} message - The user's message
   * @returns {Object} Task data with extracted details
   */
  processTaskCreationCommand(message) {
    const details = this.extractTaskDetails(message);
    
    // Ensure we have at least a description
    if (!details.description) {
      // If no description could be extracted, use the whole message
      details.description = message;
    }
    
    return {
      description: details.description,
      dueDate: details.dueDate,
      priority: details.priority,
      tags: details.tags,
      recurrenceRule: details.recurrenceRule
    };
  }
}

module.exports = NLPProcessor;