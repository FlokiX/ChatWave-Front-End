import React, { useState, useEffect } from 'react';
import { getUserProfileByUsername, uploadUserAvatar } from '../../api/userApi';
import signalRService from '../../api/signalRService';
import './EditProfileModal.css';

const API_BASE_URL = 'https://localhost:7109';

const EditProfileModal = ({ isOpen, onClose, user }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    displayName: '',
    birthDate: '',
  });
  const [avatarUrl, setAvatarUrl] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [error, setError] = useState('');

  // ✅ Обработчик обновления профилей от SignalR
  useEffect(() => {
    if (!signalRService.connection) return;

    const handleUserProfileUpdated = (data) => {
      console.log('User profile updated received:', data);
      
      // Если обновился профиль текущего пользователя - обновляем локальные данные
      if (data.userId === user?.userId) {
        setFormData(prev => ({
          ...prev,
          username: data.username || prev.username,
          email: data.email || prev.email,
          displayName: data.displayName || prev.displayName
        }));
        
        if (data.photoUrl) {
          setAvatarUrl(`${API_BASE_URL}${data.photoUrl}`);
        }
      }
    };

    signalRService.connection.on('UserProfileUpdated', handleUserProfileUpdated);

    return () => {
      signalRService.connection.off('UserProfileUpdated', handleUserProfileUpdated);
    };
  }, [user?.userId]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!isOpen || !user) return;
      
      try {
        setLoading(true);
        const profile = await getUserProfileByUsername(user.username);

        setFormData({
          username: profile.username?.value || '',
          email: profile.email?.value || '',
          displayName: profile.displayName?.value || '',
          birthDate: profile.dateOfBirth?.value 
            ? new Date(profile.dateOfBirth.value).toISOString().substring(0, 10)
            : '',
        });

        setAvatarUrl(profile.photoUrl ? `${API_BASE_URL}${profile.photoUrl}` : '');
        setIsOnline(profile.isOnline || false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка загрузки профиля');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      if (avatarUrl.startsWith('blob:')) {
        URL.revokeObjectURL(avatarUrl);
      }
    };
  }, [isOpen, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      let photoUrlToUpdate = null;

      // Сначала загружаем аватар через API (если есть файл)
      if (file) {
        const response = await uploadUserAvatar(file);
        photoUrlToUpdate = response.avatarUrl;
      }

    
      await signalRService.updateUserProfile({
        username: formData.username,
        email: formData.email,
        displayName: formData.displayName,
        birthDate: formData.birthDate || null,
        photoUrl: photoUrlToUpdate 
      });

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка обновления профиля');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setAvatarUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (!isOpen) return null;

  return (
  <div className="edit-profile-modal-overlay">
    <div className="edit-profile-modal-content">
      {loading ? (
        <div className="edit-profile-loading">
          <div className="loading-spinner"></div>
          <p>Обновление профиля...</p>
        </div>
      ) : (
        <div className="edit-profile-wrapper">
          {/* Заголовок и кнопка закрытия */}
          <div className="edit-profile-header">
            <h2 className="edit-profile-title">Редактировать профиль</h2>
            <button 
              type="button" 
              onClick={onClose}
              className="edit-profile-close-btn"
              aria-label="Закрыть"
            >
              ×
            </button>
          </div>

          {error && (
            <div className="edit-profile-error">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="edit-profile-form">
            {/* Аватар с превью */}
            <div className="edit-profile-avatar-section">
              <div className="avatar-preview-container">
                <div className="avatar-wrapper">
                  <img
                    src={avatarUrl || '/default-avatar.png'}
                    alt="Аватар"
                    className="edit-profile-avatar"
                    onError={(e) => {
                      e.currentTarget.src = '/default-avatar.png';
                    }}
                  />
                  <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`}>
                    <span className="status-dot"></span>
                  </div>
                </div>
                <div className="avatar-info">
                  <span className="status-text">
                    {isOnline ? 'В сети' : 'Не в сети'}
                  </span>
                </div>
              </div>
              
              <label className="avatar-upload-btn">
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept="image/*"
                  className="edit-profile-file-input"
                />
                <span className="upload-icon">📷</span>
                Сменить фото
              </label>
            </div>

            {/* Поля формы */}
            <div className="form-fields-grid">
              <div className="form-group">
                <label htmlFor="username" className="form-label">
                  Имя пользователя *
                </label>
                <input
                  id="username"
                  type="text"
                  name="username"
                  placeholder="Введите имя пользователя"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="edit-profile-input"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email адрес *
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="edit-profile-input"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="displayName" className="form-label">
                  Отображаемое имя
                </label>
                <input
                  id="displayName"
                  type="text"
                  name="displayName"
                  placeholder="Как вас будут видеть другие"
                  value={formData.displayName}
                  onChange={handleInputChange}
                  className="edit-profile-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="birthDate" className="form-label">
                  Дата рождения
                </label>
                <input
                  id="birthDate"
                  type="date"
                  name="birthDate"
                  value={formData.birthDate}
                  onChange={handleInputChange}
                  className="edit-profile-input"
                />
              </div>
            </div>

            {/* Кнопки действий */}
            <div className="edit-profile-actions">
              <button 
                type="button" 
                onClick={onClose}
                className="edit-profile-cancel"
              >
                Отмена
              </button>
              <button 
                type="submit" 
                className="edit-profile-save"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="button-spinner"></span>
                    Сохранение...
                  </>
                ) : (
                  'Сохранить изменения'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  </div>
);
};

export default EditProfileModal;