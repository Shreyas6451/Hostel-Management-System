import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000/api'  // Make sure this matches your backend port
});

API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['x-auth-token'] = token;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Auth APIs
export const login = (email, password) => API.post('/auth/login', { email, password });
export const registerStudent = (studentData) => API.post('/auth/register/student', studentData);
export const getProfile = () => API.get('/auth/profile');

// Student APIs
export const addStudent = (studentData) => API.post('/students/add', studentData);
export const getAllStudents = () => API.get('/students/all');
export const deleteStudent = (id) => API.delete(`/students/delete/${id}`);

// Room APIs
export const addRoom = (roomData) => API.post('/rooms/add', roomData);
export const getAllRooms = () => API.get('/rooms/all');
export const getRoomAvailability = () => API.get('/rooms/availability');
export const deleteRoom = (id) => API.delete(`/rooms/delete/${id}`);

export default API;