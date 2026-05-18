import api from './api';

export const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
}
export const getCurrentUser = async () => {
    const response = await api.get('/auth/me');
    return response.data;
}
export const changeFirstPassword = async (newPassword: string) => {
    const response = await api.post('/auth/change-first-password', { newPassword });
    return response.data;
}