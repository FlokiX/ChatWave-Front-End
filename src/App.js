// App.js
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import useAuthStore from './store/authSlice';

function App() {
  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);

  return (
    <Routes>
      <Route
        path="/"
        element={user ? <HomePage user={user} /> : <Navigate to="/login" />}
      />
      <Route path="/login" element={<LoginPage onLogin={setUser} />} />
      <Route path="/register" element={<RegisterPage onRegister={setUser} />} />
    </Routes>
  );
}

export default App;
