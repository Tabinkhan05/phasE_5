/**
 * User Entity Model
 * [Task]: T014
 * [From]: speckit.specify §5.1, speckit.plan §2.1
 */

class User {
  constructor({
    id,
    username,
    email,
    preferences = {},
    createdAt
  }) {
    this.id = id;
    this.username = username;
    this.email = email;
    this.preferences = {
      timezone: preferences.timezone || 'UTC',
      notificationSettings: {
        email: preferences.notificationSettings?.email || false,
        push: preferences.notificationSettings?.push || false,
        ...preferences.notificationSettings
      }
    };
    this.createdAt = createdAt || new Date().toISOString();
    this.lastActiveAt = new Date().toISOString();

    this.validate();
  }

  validate() {
    if (!this.username) {
      throw new Error('username is required');
    }
    if (!this.email || !this.isValidEmail(this.email)) {
      throw new Error('email must be a valid email address');
    }
    if (this.preferences.timezone && !this.isValidTimezone(this.preferences.timezone)) {
      throw new Error('timezone must be a valid IANA timezone');
    }
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isValidTimezone(timezone) {
    try {
      Intl.DateTimeFormat(undefined, { timeZone: timezone });
      return true;
    } catch (e) {
      return false;
    }
  }

  updatePreferences(newPreferences) {
    this.preferences = {
      ...this.preferences,
      ...newPreferences,
      notificationSettings: {
        ...this.preferences.notificationSettings,
        ...newPreferences.notificationSettings
      }
    };
    this.lastActiveAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      username: this.username,
      email: this.email,
      preferences: this.preferences,
      createdAt: this.createdAt,
      lastActiveAt: this.lastActiveAt
    };
  }
}

module.exports = User;