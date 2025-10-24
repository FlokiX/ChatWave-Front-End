import axios from 'axios';

const API_BASE_URL = 'https://localhost:7109/api/chats';

// Создать или получить чат между двумя пользователями

export async function createOrGetChat(userId1, userId2) {
  const response = await fetch(`${API_BASE_URL}/create-or-get`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId1, userId2 }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Ошибка API:', errorText);  // логируем ответ сервера
    throw new Error('Ошибка при создании или получении чата');
  }

  return await response.json();
}





export const getLastMessage = async (chatId) => {
  try {
    
    const messages = await getMessages(chatId);
    
    if (messages && messages.length > 0) {
      // Возвращаем последнее сообщение (самое новое)
      const lastMessage = messages[messages.length - 1];
      console.log('📨 Last message found:', lastMessage);
      return lastMessage;
    }
    
    console.log('📭 No messages in chat:', chatId);
    return null;
  } catch (error) {
    console.error('❌ Error getting last message:', error);
    return null;
  }
};


// Получить сообщения чата по chatId
export async function getMessages(chatId) {
  console.log('Получаем сообщения для чата:', chatId);
  try {
    const response = await axios.get(`${API_BASE_URL}/${chatId}/messages`);
    return response.data; // массив сообщений
  } catch (error) {
    console.error('Ошибка при загрузке сообщений', error);
    throw new Error('Ошибка при загрузке сообщений');
  }
}

// Отправить сообщение в чат
export async function sendMessage(chatId, senderId, content) {
  try {
    const response = await axios.post(`${API_BASE_URL}/${chatId}/send-message`, {
      senderId,
      content,
    });
    return response.data; // объект нового сообщения
  } catch (error) {
    console.error('Ошибка при отправке сообщения', error);
    throw new Error('Ошибка при отправке сообщения');
  }
}

