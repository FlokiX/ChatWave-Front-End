import React from 'react';

const SidebarMenu = ({ isOpen, onClose, onEditProfile }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100vh',
        width: '220px',
        backgroundColor: '#fff',
        boxShadow: '2px 0 8px rgba(0,0,0,0.15)',
        padding: '20px',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <h3 style={{ marginBottom: '20px' }}>Меню</h3>

      <button
        onClick={onEditProfile}
        style={{
          padding: '10px',
          marginBottom: '10px',
          cursor: 'pointer',
          backgroundColor: '#007bff',
          color: '#fff',
          border: 'none',
          borderRadius: '4px',
          fontSize: '16px',
        }}
      >
        Редактировать профиль
      </button>

      <button
        onClick={onClose}
        style={{
          padding: '10px',
          cursor: 'pointer',
          backgroundColor: '#e0e0e0',
          border: 'none',
          borderRadius: '4px',
          fontSize: '16px',
        }}
      >
        Закрыть
      </button>
    </div>
  );
};

export default SidebarMenu;
