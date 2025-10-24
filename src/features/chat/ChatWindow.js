import React, { useEffect, useState, useRef, useLayoutEffect } from 'react';
import { getMessages } from '../../api/chatApi';
import { getUserProfileById } from '../../api/userApi'; 
import useAuthStore from '../../store/authSlice';
import signalRService from '../../api/signalRService';
import ChatHeader from './ChatHeader';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';

function ChatWindow({ chatId }) {
  const user = useAuthStore((state) => state.user);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [contactStatus, setContactStatus] = useState({ isOnline: false, lastSeen: null });
  const [isConnected, setIsConnected] = useState(false);
  const [contactData, setContactData] = useState(null); // Данные о собеседнике

  const messagesEndRef = useRef(null);

  // Автопрокрутка сразу вниз при изменении сообщений
  useLayoutEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ block: 'end', inline: 'nearest' });
    }
  }, [messages]);



 // Обработчик обновления профиля пользователя
  useEffect(() => {
    if (!signalRService.connection) return;

    const handleUserProfileUpdated = (data) => {
      console.log('UserProfileUpdated received in chat:', data);
      
      // Если обновился профиль текущего собеседника
      if (data.userId === chatId?.contactId) {
        console.log('Updating chat header data for contact:', data.userId);
        
        // Обновляем contactData
        setContactData(prev => {
          if (!prev) {
            // Если contactData еще не загружен, создаем базовый объект
            return {
              userId: data.userId,
              username: data.username,
              displayName: data.displayName,
              email: data.email,
              photoUrl: data.photoUrl,
              dateOfBirth: data.birthDate
            };
          }
          
          // Обновляем существующие данные
          return {
            ...prev,
            username: data.username || prev.username,
            displayName: data.displayName || prev.displayName,
            email: data.email || prev.email,
            photoUrl: data.photoUrl || prev.photoUrl,
            dateOfBirth: data.birthDate || prev.dateOfBirth
          };
        });
      }
    };

    signalRService.connection.on('UserProfileUpdated', handleUserProfileUpdated);

    return () => {
      signalRService.connection.off('UserProfileUpdated', handleUserProfileUpdated);
    };
  }, [chatId?.contactId]); 



useEffect(() => {
  if (!signalRService.connection) return;

  const handleChatDeleted = (data) => {
    console.log('ChatDeleted received:', data);
    console.log('Current chatId:', chatId?.chatId);
    
    // Сравниваем chatId из данных с chatId текущего чата
    if (String(chatId?.chatId) === String(data.chatInfo)) {
      console.log('✅ Deleting current chat data');
      setMessages([]);
      setContactData(null);
      setContactStatus({ isOnline: false, lastSeen: null });
      setNewMessage('');
    } else {
      console.log('❌ This deletion does not affect current chat');
      console.log('❌ Expected:', chatId?.chatId);
      console.log('❌ Received:', data.chatInfo);
    }
  };

  signalRService.connection.on('ChatDeleted', handleChatDeleted);

  return () => {
    signalRService.connection.off('ChatDeleted', handleChatDeleted);
  };
}, [chatId?.chatId]); 






  const formatLastSeen = (date) => {
    if (!date) return 'никогда не был(а) в сети';
    const now = new Date();
    const last = new Date(date.endsWith('Z') ? date : date + 'Z');
    const diff = Math.floor((now - last) / 1000);
    if (diff < 60) return 'был(а) только что';
    if (diff < 3600) return `${Math.floor(diff / 60)} мин. назад`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ч. назад`;
    return `${Math.floor(diff / 86400)} дн. назад`;
  };

  const fetchUserStatus = async () => {
    try {
      const status = await signalRService.getUserStatus(chatId.contactId);
      setContactStatus(status.isOnline ? { isOnline: true, lastSeen: null } : { isOnline: false, lastSeen: status.lastSeen });
    } catch (error) {
      console.error('Ошибка получения статуса пользователя:', error);
    }
  };

  // Получение данных собеседника через API
  const fetchContactData = async () => {
    try {
      if (!chatId.contactId) return;
      const userData = await getUserProfileById(chatId.contactId);
      setContactData(userData);
    } catch (error) {
      console.error('Ошибка загрузки данных пользователя:', error);
    }
  };

  useEffect(() => {
  if (!chatId?.chatId || !user?.userId) return;

  let isMounted = true;

  const initializeChat = async () => {
    try {
      // Проверяем состояние соединения
      setIsConnected(signalRService.isConnectionEstablished());

      // Загружаем данные о собеседнике
      await fetchContactData();

      // Загружаем историю сообщений
      const history = await getMessages(chatId.chatId);
      if (!isMounted) return;
      setMessages(history);

      // Помечаем все непрочитанные сообщения собеседника как прочитанные
      await signalRService.markAllMessagesAsRead(chatId.chatId);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.senderId !== user.userId ? { ...msg, isRead: true } : msg
        )
      );

      // Присоединяемся к чату и подписываемся на статус пользователя
      await signalRService.joinChat(chatId.chatId);
      await signalRService.subscribeToUserStatus(chatId.contactId);
      await fetchUserStatus();

     
      const handleMessage = async (message) => {
        if (message.chatId === chatId.chatId) {
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === message.id);
            if (exists) return prev;
            if (message.senderId !== user.userId) {
              // Немедленно помечаем входящее сообщение как прочитанное
              signalRService.markMessageAsRead(message.id).catch(console.error);
              message.isRead = true;
            }
            return [...prev, message];
          });
        }
      };

      const handleStatus = (status) => {
        if (status.userId === chatId.contactId) {
          setContactStatus({
            isOnline: status.isOnline,
            lastSeen: status.isOnline ? null : status.lastSeen,
          });
        }
      };

      const handleMessageRead = ({ messageId, readerId }) => {
        // Помечаем сообщение как прочитанное, если это не наш ID
        if (readerId !== user.userId) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === messageId ? { ...msg, isRead: true } : msg
            )
          );
        }
      };

      const handleAllMessagesRead = ({ chatId: readChatId, readerId }) => {
        // Когда другой пользователь заходит — обновляем статусы
        if (readChatId === chatId.chatId && readerId !== user.userId) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.senderId === user.userId ? { ...msg, isRead: true } : msg
            )
          );
        }
      };

      
      signalRService.connection.on("ReceivePrivateMessage", handleMessage);
      signalRService.connection.on("UserStatusChanged", handleStatus);
      signalRService.connection.on("MessageRead", handleMessageRead);
      signalRService.connection.on("AllMessagesRead", handleAllMessagesRead);

      // --- Повторная синхронизация после реконнекта ---
      signalRService.connection.onreconnected(async () => {
        // При восстановлении соединения проверяем непрочитанные
        const updatedMessages = await getMessages(chatId.chatId);
        if (!isMounted) return;
        setMessages(updatedMessages);
      });
    } catch (error) {
      console.error("Ошибка инициализации чата:", error);
    }
  };

  initializeChat();

  return () => {
    isMounted = false;
    if (signalRService.connection) {
      signalRService.connection.off("ReceivePrivateMessage");
      signalRService.connection.off("UserStatusChanged");
      signalRService.connection.off("MessageRead");
      signalRService.connection.off("AllMessagesRead");
      signalRService.connection.onreconnected(null);
    }
  };
}, [chatId, user?.userId]);


  // Периодический опрос статуса офлайн пользователя
  useEffect(() => {
    if (!contactStatus.isOnline && contactStatus.lastSeen) {
      const intervalId = setInterval(fetchUserStatus, 60000);
      return () => clearInterval(intervalId);
    }
  }, [contactStatus.isOnline, contactStatus.lastSeen]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !isConnected) return;

    try {
      await signalRService.sendPrivateMessage(chatId.contactId, newMessage.trim());
      setNewMessage('');
    } catch (error) {
      console.error('Ошибка отправки:', error);
      if (error.message.includes('Cannot send data if the connection is not in the Connected state')) {
        await signalRService.startConnection();
        setIsConnected(true);
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#e6ebee', position: 'relative' }}>
      {contactData && (
      <ChatHeader
        userName={chatId?.contactName}
        status={contactStatus.isOnline ? 'В сети' : formatLastSeen(contactStatus.lastSeen)}
        isOnline={contactStatus.isOnline}
        photoUrl={chatId?.contactPhotoUrl}
        userData={contactData}
      />
    )}

      <ChatMessages messages={messages} userId={user?.userId} messagesEndRef={messagesEndRef} />

      <ChatInput
        newMessage={newMessage}
        setNewMessage={setNewMessage}
        handleSendMessage={handleSendMessage}
        disabled={!isConnected}
      />
    </div>
  );
}

export default ChatWindow;
