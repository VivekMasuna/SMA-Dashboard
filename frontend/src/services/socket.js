import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect() {
    this.socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');
    
    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  subscribeToAnalytics(userId) {
    if (this.socket) {
      this.socket.emit('subscribeToAnalytics', userId);
    }
  }

  onNewPost(callback) {
    if (this.socket) {
      this.socket.on('newPost', callback);
    }
  }

  onMetricsUpdate(callback) {
    if (this.socket) {
      this.socket.on('metricsUpdate', callback);
    }
  }

  removeListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }
}

export default new SocketService();