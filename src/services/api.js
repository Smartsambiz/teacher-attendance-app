import axios from 'axios';
//import * as SecureStore from 'expo-secure-store';

// Point this to your django server's API url
// IMPORTANT: User your computer's LAN IP Address, not localhost
// For example: http://192.168.1.100:8000/api/
const API_BASE_URL = 'http://10.222.251.186:8000/api';

// Create a configured axios instance
const api = axios.create({
    baseURL: API_BASE_URL, 
    withCredentials: true, // important for session authentication with django
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',

});





api.interceptors.request.use(
    async (config) => {
        if (["POST", "PUT", "DELETE", "PATCH"].includes(config.method.toUpperCase())) {
            try {
                await api.get('/debug/csrf/', {
                    withCredentials: true,
                    headers: { 'X-No-CSRF-Retry': 'true' },
                });
                
            } catch (error) {
                console.error('CSRF token retrieval might have failed, but proceeding anyway:', error);
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        console.log('API Response received:', response.status);
        return response;
    },
    (error) => {
        console.error('API Request failed:', error.config.url, error.response?.status);
        return Promise.reject(error);
    }
);




api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if(error.response?.status === 403 && error.response.data?.detail?.includes('CSRF')){
            console.log('CSRF error detected, attempting to get new token...');

            try{
                await api.get('/debug/csrf/');

                return api.request(error.config);
            } catch(csrfError){
                console.log('Failed to get CSRF token:', csrfError);
            }
        }
        return Promise.reject(error);
    }
);

export default api;