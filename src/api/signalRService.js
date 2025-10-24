import * as signalR from '@microsoft/signalr';

class SignalRService {
  constructor() {
    this.connection = null;
    this.isConnected = false;
    this.eventHandlers = new Map();
  }

  async startConnection() {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      this.isConnected = true;
      return;
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl('https://localhost:7109/chatHub', {
        accessTokenFactory: () => localStorage.getItem('token'),
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();

    this.connection.onclose((error) => {
      console.log('SignalR connection closed:', error);
      this.isConnected = false;
    });

    this.connection.onreconnected(() => {
      this.isConnected = true;
      this.eventHandlers.forEach((callback, eventName) => {
        this.connection.on(eventName, callback);
      });
      console.log('SignalR reconnected');
    });

    try {
      await this.connection.start();
      this.isConnected = true;
      console.log('SignalR connected!');

      this.eventHandlers.forEach((callback, eventName) => {
        this.connection.on(eventName, callback);
      });
    } catch (err) {
      this.isConnected = false;
      console.error('SignalR connection error:', err);
      throw err;
    }
  }

  isConnectionEstablished() {
    return this.isConnected &&
           this.connection &&
           this.connection.state === signalR.HubConnectionState.Connected;
  }

  async joinChat(chatId) {
    if (!this.isConnectionEstablished()) throw new Error('SignalR connection not established');
    await this.connection.invoke('JoinChat', chatId);
  }

  async sendPrivateMessage(receiverId, content) {
    if (!this.isConnectionEstablished()) throw new Error('SignalR connection not established');
    await this.connection.invoke('SendPrivateMessage', receiverId, content);
  }

  on(eventName, callback) {
    if (!this.connection) return console.error('SignalR connection is not initialized');
    this.eventHandlers.set(eventName, callback);
    this.connection.on(eventName, callback);
  }

  off(eventName) {
    if (!this.connection) return;
    this.connection.off(eventName);
    this.eventHandlers.delete(eventName);
  }

  async stop() {
    if (this.connection && this.connection.state !== signalR.HubConnectionState.Disconnected) {
      await this.connection.stop();
      this.isConnected = false;
    }
  }

  async subscribeToUserStatus(userId) {
    if (!this.isConnectionEstablished()) throw new Error('SignalR connection not established');
    await this.connection.invoke('SubscribeToUserStatus', userId);
  }

  async markMessageAsRead(messageId) {
    if (!this.isConnectionEstablished()) throw new Error('SignalR connection not established');
    await this.connection.invoke('MarkMessageAsRead', messageId);
  }

  async markAllMessagesAsRead(chatId) {
    if (!this.isConnectionEstablished()) throw new Error('SignalR connection not established');
    await this.connection.invoke('MarkAllMessagesAsRead', chatId);
  }

  async getUserStatus(userId) {
    if (!this.isConnectionEstablished()) throw new Error('SignalR connection not established');
    const status = await this.connection.invoke('RequestUserStatus', userId);
    return status; // { UserId, IsOnline, LastSeen }
  }

  //  удалить контакт и чат через SignalR
  async deleteContactAndChat(contactUserId) {
    if (!this.isConnectionEstablished()) throw new Error('SignalR connection not established');
    await this.connection.invoke('DeleteContactAndChat', contactUserId);
    // Сервер должен сам удалить контакт и все сообщения чата
  }


// обновить профиль
  async updateUserProfile(profileData) {
    if (!this.isConnectionEstablished()) {
      await this.startConnection();
    }
    return this.connection.invoke('UpdateUserProfile', profileData);
  }

}

const signalRService = new SignalRService();
export default signalRService;
