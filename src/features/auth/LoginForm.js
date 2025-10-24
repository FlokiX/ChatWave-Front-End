import React, { useState } from 'react';
import { login } from '../../api/authApi';
import useAuthStore from '../../store/authSlice';
import { useNavigate } from 'react-router-dom';
import signalRService from '../../api/signalRService'; 

function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  

  const setToken = useAuthStore((state) => state.setToken);
  const setUser = useAuthStore((state) => state.setUser);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const response = await login(username, password);

      // Сохраняем токен и юзера
      localStorage.setItem('token', response.token);
      setToken(response.token);
      setUser({
        userId: response.userId,
        username: response.username,
        displayName: response.displayName,
        email: response.email,
        dateOfBirth: response.dateOfBirth,
      });

      //  Запускаем SignalR соединение
      console.log('2. Инициализация SignalR соединения');
      await signalRService.startConnection();
      // setIsConnected(true);
      // await signalRService.subscribeToUserStatus(response.userId);

      // Переход
      navigate('/');
    } catch (err) {
      console.error('Ошибка входа:', err);
      setError(err.response?.data?.message || 'Неверное имя пользователя или пароль');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Вход в аккаунт</h2>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Имя пользователя</label>
            <input
              type="text"
              placeholder="Введите ваш username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Пароль</label>
            <input
              type="password"
              placeholder="Введите ваш пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <button
            type="submit"
            style={{
              ...styles.button,
              ...(isLoading ? styles.buttonDisabled : {}),
            }}
            disabled={isLoading}
          >
            {isLoading ? <span style={styles.loader}>Вход...</span> : 'Войти'}
          </button>
        </form>

        <div style={styles.footer}>
          Нет аккаунта?
          <button
            onClick={() => navigate('/register')}
            style={styles.linkButton}
          >
            Зарегистрироваться
          </button>
        </div>
      </div>
    </div>
  );
}


const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f7fa',
    padding: '20px',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
    padding: '40px',
    width: '100%',
    maxWidth: '450px',
  },
  title: {
    color: '#2d3748',
    fontSize: '24px',
    fontWeight: '600',
    marginBottom: '30px',
    textAlign: 'center',
  },
  error: {
    color: '#e53e3e',
    backgroundColor: '#fff5f5',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '14px',
    textAlign: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    color: '#4a5568',
    fontSize: '14px',
    fontWeight: '500',
  },
  input: {
    padding: '12px 16px',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '16px',
    transition: 'border-color 0.2s',
  },
  button: {
    backgroundColor: '#3182ce',
    color: 'white',
    padding: '14px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    marginTop: '10px',
    height: '48px',
  },
  buttonHover: {
    backgroundColor: '#2c5282',
  },
  buttonDisabled: {
    backgroundColor: '#a0aec0',
    cursor: 'not-allowed',
  },
  loader: {
    display: 'inline-block',
  },
  footer: {
    marginTop: '20px',
    textAlign: 'center',
    color: '#718096',
    fontSize: '14px',
  },
  linkButton: {
    background: 'none',
    border: 'none',
    color: '#3182ce',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    marginLeft: '5px',
    padding: '0',
  },
};

export default LoginForm;