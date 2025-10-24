import React, { useEffect, useState, useCallback } from 'react';

import { getContacts, addContact, deleteContact } from '../../api/contactsApi';
import useAuthStore from '../../store/authSlice';
import { createOrGetChat, getMessages} from '../../api/chatApi';
import { getUserProfileById } from '../../api/userApi';
import signalRService from '../../api/signalRService';
import './ContactsList.css';

const API_BASE_URL = 'https://localhost:7109';

function ContactsList({ onChatSelected }) {
  const user = useAuthStore((state) => state.user);

  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [contactToDelete, setContactToDelete] = useState(null);

  const [contactPhotos, setContactPhotos] = useState({});

  // ОБНОВЛЕННАЯ ФУНКЦИЯ ЗАГРУЗКИ КОНТАКТОВ С СООБЩЕНИЯМИ
const fetchContacts = useCallback(async () => {
  try {
    setLoading(true);
    const contactsData = await getContacts(user.userId);
    
    console.log('👥 Contacts loaded:', contactsData.length);
    
    // ЗАГРУЖАЕМ ПОСЛЕДНИЕ СООБЩЕНИЯ ДЛЯ КАЖДОГО КОНТАКТА
    const contactsWithMessages = await Promise.all(
      contactsData.map(async (contact) => {
        try {
          console.log(`🔄 Getting chat for contact: ${contact.displayName}`);
          
          // Создаем или получаем чат
          const chat = await createOrGetChat(user.userId, contact.contactUserId);
          console.log(`💬 Chat found: ${chat.id} for ${contact.displayName}`);
          
          // Получаем все сообщения и берем последнее
          const messages = await getMessages(chat.id);
          const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
          
          console.log(`📨 Last message for ${contact.displayName}:`, lastMessage?.content);
          
          return {
            ...contact,
            chatId: chat.id, // СОХРАНЯЕМ chatId ДЛЯ ОБНОВЛЕНИЙ
            lastMessage: lastMessage?.content || null,
            lastMessageTime: lastMessage?.sentAt || null
          };
        } catch (err) {
          console.error(`❌ Error loading messages for ${contact.displayName}:`, err);
          return { 
            ...contact, 
            chatId: null, 
            lastMessage: null, 
            lastMessageTime: null 
          };
        }
      })
    );
    
    console.log('✅ All contacts with messages:', contactsWithMessages);
    setContacts(contactsWithMessages);
    setFilteredContacts(contactsWithMessages);
  } catch (err) {
    console.error('❌ Error loading contacts:', err);
    setError('Не удалось загрузить контакты');
  } finally {
    setLoading(false);
  }
}, [user?.userId]);

  useEffect(() => {
    if (user) {
      fetchContacts();
    }
  }, [user, fetchContacts]);

  // Загружаем фото для каждого контакта
  useEffect(() => {
    const fetchContactPhotos = async () => {
      const photosMap = {};

      for (const contact of contacts) {
        try {
          const userData = await getUserProfileById(contact.contactUserId);
          const photo = userData.photoUrl;
          const formattedPhotoUrl = photo
            ? (photo.startsWith('http') ? photo : `${API_BASE_URL}${photo}`)
            : '/default-avatar.png';
          photosMap[contact.contactUserId] = formattedPhotoUrl;
        } catch (err) {
          console.error(`Ошибка загрузки фото для ${contact.displayName}:`, err);
          photosMap[contact.contactUserId] = '/default-avatar.png';
        }
      }

      setContactPhotos(photosMap);
    };

    if (contacts.length > 0) {
      fetchContactPhotos();
    }
  }, [contacts]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter(contact =>
        contact.displayName.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredContacts(filtered);
    }
  }, [searchQuery, contacts]);

  const handleAddContact = async (e) => {
    e.preventDefault();
    setError('');
    if (!newUsername.trim()) {
      setError('Введите username');
      return;
    }

    try {
      const newContact = await addContact(user.userId, newUsername.trim());
      setContacts(prev => [...prev, newContact]);
      setNewUsername('');
      setSearchQuery('');
    } catch (err) {
      console.error('Ошибка добавления контакта:', err);
      setError(err.response?.data?.message || 'Не удалось добавить контакт');
    }
  };

  const handleSelectContact = async (contact) => {
    setSelectedContactId(contact.id);
    try {
      const chat = await createOrGetChat(user.userId, contact.contactUserId);
      onChatSelected({
        chatId: chat.id,
        contactId: contact.contactUserId,
        contactName: contact.displayName,
        contactPhotoUrl: contactPhotos[contact.contactUserId] || '/default-avatar.png'
      });
    } catch (err) {
      console.error('Ошибка создания чата:', err);
      setError('Не удалось открыть чат');
    }
  };

  const handleRightClick = (e, contact) => {
    e.preventDefault();
    setContactToDelete(contact);
    setShowConfirmDelete(true);
  };




//БЛОК ОБНОЛЕНИЯ
useEffect(() => {
  if (!signalRService.connection) return;

  const handleUserProfileUpdated = (data) => {
    console.log('UserProfileUpdated received in contacts:', data);
    
    // Обновляем контакт в списке
    setContacts(prev => prev.map(contact => 
      contact.contactUserId === data.userId
        ? { 
            ...contact, 
            displayName: data.displayName || data.username,
          }
        : contact
    ));
    
    // Обновляем filteredContacts
    setFilteredContacts(prev => prev.map(contact => 
      contact.contactUserId === data.userId 
        ? { ...contact, displayName: data.displayName || data.username }
        : contact
    ));

    setContactPhotos(prev => {
      // Проверяем есть ли контакт в актуальном состоянии contacts
      const contactExists = contacts.some(c => c.contactUserId === data.userId);
      
      if (data.photoUrl && contactExists) {
        const formattedPhotoUrl = data.photoUrl.startsWith('http') 
          ? data.photoUrl 
          : `${API_BASE_URL}${data.photoUrl}`;
        
        return {
          ...prev,
          [data.userId]: formattedPhotoUrl
        };
      }
      return prev; // Если контакта нет - возвращаем без изменений
    });
  };

 
  signalRService.connection.on('UserProfileUpdated', handleUserProfileUpdated);

 
  return () => {
    signalRService.connection.off('UserProfileUpdated', handleUserProfileUpdated);
  };
}, []); 




useEffect(() => {
  if (!signalRService.connection) return;

  const handleLastMessageUpdated = (data) => {
    // Ищем контакт по chatId
    const foundContact = contacts.find(c => c.chatId === data.chatId);
    
    if (foundContact) {
      setContacts(prev => prev.map(contact =>
        contact.chatId === data.chatId
          ? {
              ...contact,
              lastMessage: data.content,
              lastMessageTime: parseSentAt(data.sentAt)
            }
          : contact
      ));

      setFilteredContacts(prev => prev.map(contact =>
        contact.chatId === data.chatId
          ? {
              ...contact,
              lastMessage: data.content,
              lastMessageTime: parseSentAt(data.sentAt)
            }
          : contact
      ));
    }
  };

  signalRService.connection.on("ContactLastMessageUpdated", handleLastMessageUpdated);

  return () => {
    signalRService.connection.off("ContactLastMessageUpdated", handleLastMessageUpdated);
  };
}, [signalRService.connection, contacts]);

const parseSentAt = (sentAtStr) => {
 
  const [date, time] = sentAtStr.split(' ');
  const [day, month, year] = date.split('.');
  return new Date(`${year}-${month}-${day}T${time}`);
};





//БЛООООК УДАЛЕНИЯ 
useEffect(() => {
  if (!signalRService.connection) return;

  const handleContactDeleted = (data) => {
    //console.log('ContactDeleted received:', data);
    
    // УДАЛЯЕМ ОБОИХ: и user1 и user2
    setContacts(prev => prev.filter(c => 
        c.contactUserId !== data.user1Id && 
        c.contactUserId !== data.user2Id
    ));
    
    setFilteredContacts(prev => prev.filter(c => 
        c.contactUserId !== data.user1Id && 
        c.contactUserId !== data.user2Id
    ));
    
    // Закрываем чат если открыт с любым из этих пользователей
    if (selectedContactId === data.user1Id || selectedContactId === data.user2Id) {
        setSelectedContactId(null);
        onChatSelected(null);
    }
  };

  signalRService.connection.on('ContactDeleted', handleContactDeleted);

  return () => {
    signalRService.connection.off('ContactDeleted', handleContactDeleted);
  };
}, [selectedContactId, onChatSelected]);






// Подтверждение удаления (локально + отправка на сервер через SignalR)
const confirmDelete = async () => {
  if (!contactToDelete) return;

  try {
    await signalRService.deleteContactAndChat(contactToDelete.contactUserId);

    // Мгновенное обновление UI локально 
    setContacts(prev => prev.filter(c => c.contactUserId !== contactToDelete.contactUserId));
    setFilteredContacts(prev => prev.filter(c => c.contactUserId !== contactToDelete.contactUserId));
    
    if (selectedContactId === contactToDelete.contactUserId) {
      setSelectedContactId(null);
      onChatSelected(null);
    }

  } catch (err) {
    console.error('Ошибка удаления контакта и чата через SignalR:', err);
    setError(err.message || 'Ошибка при удалении контакта');
  } finally {
    setShowConfirmDelete(false);
    setContactToDelete(null);
  }
};


if (!user) return <div className="loading">Загрузка пользователя...</div>;

return (
  <div className="contacts-container">
    <div className="contacts-header">
      <h3>Контакты</h3>
      <form onSubmit={handleAddContact} className="search-add-form">
        <input
          type="text"
          placeholder="Поиск или добавление контакта..."
          value={searchQuery || newUsername}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setNewUsername(e.target.value);
          }}
          className="search-input"
        />
        <button
          type="submit"
          className="add-button"
          disabled={!newUsername.trim()}
        >
          +
        </button>
      </form>
      {error && <div className="error-message">{error}</div>}
    </div>

    {loading ? (
      <div className="loading">Загрузка...</div>
    ) : filteredContacts.length > 0 ? (
    <ul className="contacts-list">
  {filteredContacts.map((contact) => (
    <li
      key={contact.id}
      onClick={() => handleSelectContact(contact)}
      onContextMenu={(e) => handleRightClick(e, contact)}
      className={`contact-item ${contact.id === selectedContactId ? 'selected' : ''}`}
    >
      <img
        src={contactPhotos[contact.contactUserId] || '/default-avatar.png'}
        alt="Аватар"
        className="contact-avatar"
        onError={(e) => { e.currentTarget.src = '/default-avatar.png'; }}
      />
      <div className="contact-info">
        <div className="contact-header">
          <span className="contact-name">{contact.displayName}</span>
          {contact.lastMessageTime && (
            <span className="contact-message-time">
              {new Date(contact.lastMessageTime).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </span>
          )}
        </div>
        {contact.lastMessage ? (
          <span className="contact-last-message">
            {contact.lastMessage}
          </span>
        ) : (
          <span className="contact-last-message"></span>
        )}
      </div>
    </li>
  ))}
</ul>
    ) : (
      <div className="no-contacts">
        {searchQuery ? 'Контакты не найдены' : 'У вас пока нет контактов'}
      </div>
    )}

    {showConfirmDelete && (
      <div className="confirm-dialog">
        <div className="confirm-content">
          <p>Удалить контакт <strong>{contactToDelete?.displayName}</strong>?</p>
          <div className="confirm-buttons">
            <button onClick={confirmDelete} className="confirm-button yes">Удалить</button>
            <button onClick={() => setShowConfirmDelete(false)} className="confirm-button no">Отмена</button>
          </div>
        </div>
      </div>
    )}
  </div>
);

}

export default ContactsList;
