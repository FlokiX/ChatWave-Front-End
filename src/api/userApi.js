import axios from 'axios';
const API_URL = 'https://localhost:7109/api';
//  Получить пользователя по username
export const getUserProfileByUsername = async (username) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/users/${username}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data; 
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Ошибка получения пользователя');
    } else {
      throw new Error(error.message || 'Ошибка сети');
    }
  }
};

// Обновить профиль пользователя
export const updateUserProfile = async (userId, data) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.put(`${API_URL}/users/${userId}`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data; 
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Ошибка обновления профиля');
    } else {
      throw new Error(error.message || 'Ошибка сети');
    }
  }
};

// Загрузить или обновить аватар
export const uploadUserAvatar = async (file) => {
  try {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post(`${API_URL}/users/avatar`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });

    return response.data; // { avatarUrl: "..." }
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Ошибка загрузки аватара');
    } else {
      throw new Error(error.message || 'Ошибка сети');
    }
  }
};

// Удалить аватар
export const deleteUserAvatar = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.delete('/api/users/avatar', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data; // { message: "Аватар удалён" }
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Ошибка удаления аватара');
    } else {
      throw new Error(error.message || 'Ошибка сети');
    }
  }
};


// Получить пользователя по ID
export const getUserProfileById = async (userId) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/users/id/${userId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data; 
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Ошибка получения пользователя по ID');
    } else {
      throw new Error(error.message || 'Ошибка сети');
    }
  }
};
