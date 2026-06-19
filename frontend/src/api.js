// Yara Alsakbani - api.js
// Centralized Axios API service for communicating with the FastAPI backend.

import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const createSurvey = (data) => api.post('/surveys/', data);
export const getAllSurveys = () => api.get('/surveys/');
export const getSurvey = (id) => api.get(`/surveys/${id}`);
export const updateSurvey = (id, data) => api.put(`/surveys/${id}`, data);
export const deleteSurvey = (id) => api.delete(`/surveys/${id}`);
