import React, { useState } from 'react';
import ContactsList from '../features/contacts/ContactsList';
import ChatWindow from '../features/chat/ChatWindow';
import SidebarMenu from '../components/SidebarMenu';
import EditProfileModal from '../features/profile/EditProfileModal';
import useAuthStore from '../store/authSlice';

const HomePage = () => {
  const [currentChatId, setCurrentChatId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const user = useAuthStore((state) => state.user);

 return (
  <div style={{ display: 'flex', height: '100vh', backgroundColor: '#fff' }}>
    {/* Вертикальное поле слева с кнопкой */}
    <div
      style={{
        width: '60px',
        backgroundColor: '#f0f0f0',
        display: 'flex',
        flexDirection: 'column', 
        alignItems: 'center',    
        borderRight: '1px solid #e6e6e6',
        paddingTop: '10px',      // отступ сверху
      }}
    >
      <button
        onClick={() => setSidebarOpen(true)}
        style={{
          backgroundColor: 'transparent',
          border: 'none',
          fontSize: '24px',
          cursor: 'pointer',
        }}
      >
        ☰
      </button>
    </div>

      {/* Боковое меню */}
      <SidebarMenu
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onEditProfile={() => {
          setProfileModalOpen(true);
          setSidebarOpen(false);
        }}
      />

      {/* Модальное окно профиля */}
      {profileModalOpen && (
        <EditProfileModal
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          user={user}
        />
      )}

      {/* Блок контактов */}
      <div
        style={{
          width: '280px',
          borderRight: '1px solid #e6e6e6',
          backgroundColor: '#f8f8f8',
          overflowY: 'auto',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        <ContactsList onChatSelected={setCurrentChatId} />
      </div>

      {/* Блок чата */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#fff',
        }}
      >
        {currentChatId ? (
          <ChatWindow chatId={currentChatId} />
        ) : (
          <div
            style={{
              display: 'flex',
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              color: '#999',
              fontSize: '14px',
              backgroundColor: '#f8f8f8',
            }}
          >
            <p>Выберите контакт для начала чата</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
