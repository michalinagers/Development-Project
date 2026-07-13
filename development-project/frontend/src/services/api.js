import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000', //backend URL
});

export const getComplaints = () => API.get('/complaints');
export const submitComplaint = (data) => API.post('/complaints', data);
export const getAppointments = () => API.get('/appointments');
export const getPatients = () => API.get('/patients');
export const getResults = () => API.get('/results');
export const submitResult = (data) => API.post('/results', data);