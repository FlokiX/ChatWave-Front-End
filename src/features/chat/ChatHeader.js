import React, { useState } from 'react';
import DropdownMenu from './DropdownMenu';

const ChatHeader = ({ 
  userName, 
  status, 
  isOnline, 
  photoUrl, 
  userData
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  const firstLetter = userName ? userName.charAt(0).toUpperCase() : 'U';

  const menuItems = [
    {
      label: 'Посмотреть профиль',
      icon: '👤',
      onClick: () => {
        setShowProfileModal(true);
        setIsMenuOpen(false);
      }
    },
  ];

  const getValue = (field) => {
    if (!field) return null;
    if (typeof field === 'object' && field !== null && 'value' in field) {
      return field.value;
    }
    return field;
  };

  return (
    <>
      <div className="chat-header">
        {/* Основная строка с информацией */}
        <div className="chat-header-main">
          <div className="user-info">
            <div className="avatar-container">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Аватар"
                  className="user-avatar"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/default-avatar.png';
                  }}
                />
              ) : (
                <div className="avatar-placeholder">
                  {firstLetter}
                </div>
              )}
              <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`} />
            </div>

            <div className="user-details">
              <span className="user-name">
                {getValue(userData?.displayName) || userName}
              </span>
              <span className="user-status">
                {isOnline ? 'В сети' : status || 'Не в сети'}
              </span>
            </div>
          </div>

          {/* Кнопка меню */}
          <div className="menu-container">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="menu-button"
              aria-label="Меню"
            >
              <div className="menu-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </button>

            <DropdownMenu
              isOpen={isMenuOpen}
              onClose={() => setIsMenuOpen(false)}
              items={menuItems}
              position={{ right: 0, top: '45px' }}
            />
          </div>
        </div>
      </div>

      {/* Модальное окно профиля */}
      {showProfileModal && (
        <UserProfileModal
          userData={userData}
          userName={userName}
          photoUrl={photoUrl}
          isOnline={isOnline}
          status={status}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      <style jsx>{`
        .chat-header {
          background: linear-gradient(135deg, #0088cc 0%, #0066aa 100%);
          color: white;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
        }

        .chat-header-main {
          padding: 12px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .avatar-container {
          position: relative;
          width: 48px;
          height: 48px;
        }

        .user-avatar {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .avatar-placeholder {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justifyContent: center;
          font-size: 20px;
          font-weight: 600;
          color: white;
          border: 3px solid rgba(255, 255, 255, 0.2);
        }

        .status-indicator {
          position: absolute;
          bottom: 2px;
          right: 2px;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          border: 2px solid white;
          transition: all 0.3s ease;
        }

        .status-indicator.online {
          background: #22c55e;
          box-shadow: 0 0 8px rgba(34, 197, 94, 0.6);
        }

        .status-indicator.offline {
          background: #94a3b8;
        }

        .user-details {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .user-name {
          font-weight: 600;
          font-size: 16px;
          line-height: 1.2;
        }

        .user-status {
          font-size: 13px;
          opacity: 0.9;
          font-weight: 400;
        }

        .menu-container {
          position: relative;
        }

        .menu-button {
          background: rgba(255, 255, 255, 0.1);
          border: none;
          border-radius: 10px;
          color: white;
          cursor: pointer;
          padding: 8px;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .menu-button:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: scale(1.05);
        }

        .menu-button:active {
          transform: scale(0.95);
        }

        .menu-dots {
          display: flex;
          flex-direction: column;
          gap: 3px;
          width: 18px;
        }

        .menu-dots span {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: white;
          transition: all 0.3s ease;
        }

        .menu-button:hover .menu-dots span {
          background: rgba(255, 255, 255, 0.9);
        }

        /* Адаптивность */
        @media (max-width: 480px) {
          .chat-header-main {
            padding: 10px 16px;
          }
          
          .avatar-container {
            width: 42px;
            height: 42px;
          }
          
          .user-name {
            font-size: 15px;
          }
          
          .user-status {
            font-size: 12px;
          }
        }
      `}</style>
    </>
  );
};

// Компонент модального окна профиля
const UserProfileModal = ({ userData, userName, photoUrl, isOnline, status, onClose }) => {
  const getValue = (field) => {
    if (!field) return null;
    if (typeof field === 'object' && field !== null && 'value' in field) {
      return field.value;
    }
    return field;
  };

  const firstLetter = userName ? userName.charAt(0).toUpperCase() : 'U';

  const formatDate = (dateString) => {
    if (!dateString) return null;
    try {
      return new Date(dateString).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return null;
    try {
      return new Date(dateString).toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="profile-modal-overlay" onClick={onClose}>
      <div className="profile-modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Заголовок и кнопка закрытия */}
        <div className="profile-modal-header">
          <h2 className="profile-modal-title">Профиль пользователя</h2>
          <button 
            type="button" 
            onClick={onClose}
            className="profile-modal-close-btn"
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>

        <div className="profile-modal-body">
          {/* Аватар и основная информация */}
          <div className="profile-avatar-section">
            <div className="profile-avatar-container">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Аватар"
                  className="profile-avatar"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/default-avatar.png';
                  }}
                />
              ) : (
                <div className="profile-avatar-placeholder">
                  {firstLetter}
                </div>
              )}
              <div className={`profile-status-badge ${isOnline ? 'online' : 'offline'}`}>
                <span className="status-dot"></span>
                {isOnline ? 'В сети' : 'Не в сети'}
              </div>
            </div>
            
            <div className="profile-main-info">
              <h3 className="profile-name">
                {getValue(userData?.displayName) || userName}
              </h3>
              {getValue(userData?.username) && (
                <p className="profile-username">
                  {getValue(userData.username)}
                </p>
              )}
              {!isOnline && status && (
                <p className="last-seen-text">
                  Был(а) в сети: {status}
                </p>
              )}
            </div>
          </div>

          {/* Детальная информация */}
          <div className="profile-details">
            <h4 className="details-title">Информация</h4>
            
            <div className="details-grid">
              {/* Email */}
              {getValue(userData?.email) && (
                <div className="detail-item">
                  <span className="detail-label">
                    <span className="detail-icon">📧</span>
                    Email:
                  </span>
                  <span className="detail-value">{getValue(userData.email)}</span>
                </div>
              )}

              {/* Дата рождения */}
              {getValue(userData?.dateOfBirth) && (
                <div className="detail-item">
                  <span className="detail-label">
                    <span className="detail-icon">🎂</span>
                    Дата рождения:
                  </span>
                  <span className="detail-value">
                    {formatDate(getValue(userData.dateOfBirth))}
                  </span>
                </div>
              )}

              {/* Последний раз в сети */}
              {getValue(userData?.lastSeen) && !isOnline && (
                <div className="detail-item">
                  <span className="detail-label">
                    <span className="detail-icon">🕒</span>
                    Был(а) в сети:
                  </span>
                  <span className="detail-value">
                    {formatDateTime(getValue(userData.lastSeen))}
                  </span>
                </div>
              )}

              {/* Статус онлайн */}
              {isOnline && (
                <div className="detail-item">
                  <span className="detail-label">
                    <span className="detail-icon">🟢</span>
                    Статус:
                  </span>
                  <span className="detail-value online-status">В сети</span>
                </div>
              )}
            </div>
          </div>

          {/* Если данных нет */}
          {!userData && (
            <div className="no-data-message">
              <div className="no-data-icon">👤</div>
              <p>Данные профиля недоступны</p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .profile-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 20px;
          animation: fadeIn 0.3s ease-out;
        }

        .profile-modal-content {
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          width: 100%;
          max-width: 440px;
          max-height: 90vh;
          overflow-y: auto;
          animation: modalAppear 0.3s ease-out;
        }

        @keyframes modalAppear {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .profile-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px 24px 0;
          border-bottom: 1px solid #f0f0f0;
          padding-bottom: 20px;
        }

        .profile-modal-title {
          margin: 0;
          font-size: 1.4rem;
          font-weight: 600;
          color: #1a1a1a;
        }

        .profile-modal-close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 6px;
          color: #666;
          transition: all 0.2s;
        }

        .profile-modal-close-btn:hover {
          background: #f5f5f5;
          color: #333;
        }

        .profile-modal-body {
          padding: 24px;
        }

        .profile-avatar-section {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 32px;
          padding-bottom: 24px;
          border-bottom: 1px solid #f0f0f0;
        }

        .profile-avatar-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .profile-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          object-fit: cover;
          border: 4px solid #f8fafc;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
        }

        .profile-avatar-placeholder {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          font-weight: 600;
          color: white;
          border: 4px solid #f8fafc;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
        }

        .profile-status-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          padding: 6px 12px;
          border-radius: 20px;
          background: #f8fafc;
        }

        .profile-status-badge.online {
          color: #22c55e;
        }

        .profile-status-badge.offline {
          color: #94a3b8;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .profile-status-badge.online .status-dot {
          background: #22c55e;
        }

        .profile-status-badge.offline .status-dot {
          background: #94a3b8;
        }

        .profile-main-info {
          flex: 1;
        }

        .profile-name {
          margin: 0 0 4px 0;
          font-size: 1.5rem;
          font-weight: 600;
          color: #1a1a1a;
        }

        .profile-username {
          margin: 0 0 4px 0;
          font-size: 1rem;
          color: #64748b;
        }

        .last-seen-text {
          margin: 0;
          font-size: 0.875rem;
          color: #94a3b8;
        }

        .profile-details {
          margin-bottom: 20px;
        }

        .details-title {
          margin: 0 0 16px 0;
          font-size: 1.1rem;
          font-weight: 600;
          color: #374151;
        }

        .details-grid {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          padding: 16px;
          background: #f8fafc;
          border-radius: 12px;
          transition: all 0.2s ease;
        }

        .detail-item:hover {
          background: #f1f5f9;
          transform: translateY(-1px);
        }

        .detail-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          color: #374151;
          font-size: 0.9rem;
        }

        .detail-icon {
          font-size: 1rem;
        }

        .detail-value {
          color: #1a1a1a;
          font-size: 0.9rem;
          text-align: right;
          word-break: break-word;
          font-weight: 500;
        }

        .online-status {
          color: #22c55e;
          font-weight: 600;
        }

        .no-data-message {
          text-align: center;
          padding: 40px 20px;
          color: #64748b;
        }

        .no-data-icon {
          font-size: 3rem;
          margin-bottom: 12px;
          opacity: 0.5;
        }

        /* Адаптивность */
        @media (max-width: 640px) {
          .profile-modal-content {
            margin: 20px;
            max-height: calc(100vh - 40px);
          }
          
          .profile-avatar-section {
            flex-direction: column;
            text-align: center;
          }
          
          .detail-item {
            flex-direction: column;
            gap: 8px;
            align-items: flex-start;
          }
          
          .detail-value {
            text-align: left;
          }
        }

        @media (max-width: 480px) {
          .profile-modal-body {
            padding: 20px;
          }
          
          .profile-avatar {
            width: 70px;
            height: 70px;
          }
          
          .profile-avatar-placeholder {
            width: 70px;
            height: 70px;
            font-size: 24px;
          }
          
          .profile-name {
            font-size: 1.3rem;
          }
        }
      `}</style>
    </div>
  );
};

export default ChatHeader;