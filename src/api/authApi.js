import axios from 'axios';

const API_URL = 'https://localhost:7109/api';

export const login = async (username, password) => {
  const res = await axios.post(`${API_URL}/auth/login`, { username, password });
  return res.data;
};

export const register = async (username, displayName, email, password, dateOfBirth) => {
  const res = await axios.post(`${API_URL}/auth/register`, {
    username,
    displayName,
    email,
    password,
    dateOfBirth,
  });
  return res.data;
};

export const fetchUserByUsername = async (username) => {
  const res = await axios.get(`${API_URL}/users/${username}`); 
  return res.data;
};
