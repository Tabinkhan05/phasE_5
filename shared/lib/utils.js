/**
 * Common utilities for the Todo Chatbot Platform
 * [Task]: T005
 * [From]: speckit.specify §3.1, speckit.plan §9.2
 */

// Logger utility
class Logger {
  static log(level, message, meta = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      ...meta
    };
    
    console.log(JSON.stringify(logEntry));
  }

  static info(message, meta = {}) {
    this.log('info', message, meta);
  }

  static error(message, meta = {}) {
    this.log('error', message, meta);
  }

  static warn(message, meta = {}) {
    this.log('warn', message, meta);
  }

  static debug(message, meta = {}) {
    this.log('debug', message, meta);
  }
}

// Dapr client utility
class DaprClient {
  constructor() {
    this.daprHttpPort = process.env.DAPR_HTTP_PORT || 3500;
    this.daprGrpcPort = process.env.DAPR_GRPC_PORT || 50001;
    this.baseUrl = `http://localhost:${this.daprHttpPort}`;
  }

  // Publish an event
  async publishEvent(pubsubName, topic, data) {
    try {
      const response = await fetch(`${this.baseUrl}/v1.0/publish/${pubsubName}/${topic}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`Failed to publish event: ${response.status} ${response.statusText}`);
      }

      Logger.info('Event published successfully', { pubsubName, topic });
      return true;
    } catch (error) {
      Logger.error('Error publishing event', { error: error.message, pubsubName, topic });
      throw error;
    }
  }

  // Save state
  async saveState(storeName, key, value) {
    try {
      const stateUrl = `${this.baseUrl}/v1.0/state/${storeName}`;
      const stateItem = {
        key,
        value
      };

      const response = await fetch(stateUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify([stateItem])
      });

      if (!response.ok) {
        throw new Error(`Failed to save state: ${response.status} ${response.statusText}`);
      }

      Logger.info('State saved successfully', { storeName, key });
      return true;
    } catch (error) {
      Logger.error('Error saving state', { error: error.message, storeName, key });
      throw error;
    }
  }

  // Get state
  async getState(storeName, key) {
    try {
      const response = await fetch(`${this.baseUrl}/v1.0/state/${storeName}/${key}`);

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`Failed to get state: ${response.status} ${response.statusText}`);
      }

      const value = await response.json();
      Logger.info('State retrieved successfully', { storeName, key });
      return value;
    } catch (error) {
      Logger.error('Error getting state', { error: error.message, storeName, key });
      throw error;
    }
  }

  // Get secret
  async getSecret(storeName, key) {
    try {
      const response = await fetch(`${this.baseUrl}/v1.0/secrets/${storeName}/${key}`);

      if (!response.ok) {
        throw new Error(`Failed to get secret: ${response.status} ${response.statusText}`);
      }

      const secrets = await response.json();
      Logger.info('Secret retrieved successfully', { storeName, key });
      return secrets[key];
    } catch (error) {
      Logger.error('Error getting secret', { error: error.message, storeName, key });
      throw error;
    }
  }
}

module.exports = {
  Logger,
  DaprClient
};