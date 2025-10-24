import axios from 'axios';
const API_URL = 'https://localhost:7109/api';

export const getContacts = async (userId) => {
  const res = await axios.get(`${API_URL}/contacts/${userId}`);
  return res.data;
};

export const addContact = async (ownerUserId, targetUsername) => {
  const res = await axios.post(`${API_URL}/contacts/${ownerUserId}/add`, {
    targetUsername,
  });
  return res.data;
};

export const deleteContact = async (ownerUserId, contactId) => {
  const response = await axios.delete(`${API_URL}/contacts/${ownerUserId}/${contactId}`);
  return response.data;
};