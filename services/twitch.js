// Twitch EventSub WebSocket Manager
export class TwitchEventSub {
  constructor(store) {
    this.store = store;
    this.ws = null;
    this.sessionId = null;
    this.handlers = {
      'channel.channel_points_custom_reward_redemption.add': []
    };
  }

  async connect(accessToken, userId) {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket('wss://eventsub.wss.twitch.tv/ws');

      this.ws.onopen = () => {
        console.log('Twitch EventSub connected');
      };

      this.ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        this.handleMessage(message, accessToken, userId, resolve);
      };

      this.ws.onerror = (error) => {
        console.error('Twitch EventSub error:', error);
        reject(error);
      };

      this.ws.onclose = () => {
        console.log('Twitch EventSub disconnected');
      };

      // Timeout after 10 seconds if no welcome
      setTimeout(() => {
        if (!this.sessionId) {
          reject(new Error('Twitch EventSub connection timeout'));
        }
      }, 10000);
    });
  }

  handleMessage(message, accessToken, userId, resolve) {
    const { metadata, payload } = message;

    if (metadata.message_type === 'session_welcome') {
      this.sessionId = payload.session.id;
      console.log('Session ID:', this.sessionId);
      this.subscribe(accessToken, userId);
      resolve();
    }

    if (metadata.message_type === 'notification') {
      const eventType = metadata.subscription_type;
      if (this.handlers[eventType]) {
        this.handlers[eventType].forEach(cb => cb(payload.event));
      }
    }

    if (metadata.message_type === 'session_keepalive') {
      // Respond with keepalive
    }
  }

  subscribe(accessToken, userId) {
    const subscription = {
      type: 'channel.channel_points_custom_reward_redemption.add',
      version: '1',
      condition: {
        broadcaster_user_id: userId
      },
      transport: {
        method: 'websocket',
        session_id: this.sessionId
      }
    };

    // In a real implementation, this would use the Twitch API
    // For now, just log
    console.log('Subscribing to redemptions for user:', userId);
  }

  on(eventType, callback) {
    if (this.handlers[eventType]) {
      this.handlers[eventType].push(callback);
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

export default TwitchEventSub;
