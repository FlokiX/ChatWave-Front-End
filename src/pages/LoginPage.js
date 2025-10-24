import React from 'react';
import LoginForm from '../features/auth/LoginForm';
import { Link } from 'react-router-dom';

function LoginPage() {
  return (
    <div>
      <h1>Вход</h1>
      <LoginForm />
    </div>
  );
}

export default LoginPage;
