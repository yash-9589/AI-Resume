// import axios from "axios";

// export const baseURLL = "http://localhost:8081";

// export const axiosInstance = axios.create({
//     baseURL: baseURLL,
// });

// export const generateResume = async (description) => {
//     const response = await axiosInstance.post("/api/v1/resume/generate", {
//          userDescription : description,
//     });

//  return response.data;
// };

import axios from "axios";

export const baseURL = "http://localhost:8081";

// Create axios instance with interceptors
export const axiosInstance = axios.create({
    baseURL: baseURL,
    timeout: 30000, // 30 seconds timeout
    headers: {
        'Content-Type': 'application/json',
    }
});

// Request interceptor for logging and auth
axiosInstance.interceptors.request.use(
    (config) => {
        console.log('Making request to:', config.url);
        // Add auth token if exists
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
    (response) => {
        console.log('Response received:', response.status);
        return response;
    },
    (error) => {
        // Handle different error scenarios
        if (error.code === 'ECONNABORTED') {
            error.message = 'Request timeout - The server took too long to respond';
        } else if (error.code === 'ERR_NETWORK') {
            error.message = 'Network error - Please check your internet connection';
        } else if (error.response) {
            // Server responded with error status
            switch (error.response.status) {
                case 400:
                    error.message = 'Bad request - Please check your input';
                    break;
                case 401:
                    error.message = 'Unauthorized - Please login again';
                    break;
                case 404:
                    error.message = 'Resource not found';
                    break;
                case 500:
                    error.message = 'Server error - Please try again later';
                    break;
                default:
                    error.message = error.response.data?.message || 'Something went wrong';
            }
        } else {
            error.message = 'Cannot connect to server - Please check if the backend is running';
        }
        
        console.error('Response error:', error.message);
        return Promise.reject(error);
    }
);

// API Functions
export const generateResume = async (description) => {
    if (!description || description.trim().length < 10) {
        throw new Error('Please provide a detailed description (at least 10 characters)');
    }
    
    const response = await axiosInstance.post("/api/v1/resume/generate", {
        userDescription: description,
    });
    
    return response.data;
};

// Future API functions
export const saveResume = async (resumeData) => {
    const response = await axiosInstance.post("/api/v1/resume/save", resumeData);
    return response.data;
};

export const getResumes = async () => {
    const response = await axiosInstance.get("/api/v1/resume/list");
    return response.data;
};

export const getResumeById = async (id) => {
    const response = await axiosInstance.get(`/api/v1/resume/${id}`);
    return response.data;
};

export const deleteResume = async (id) => {
    const response = await axiosInstance.delete(`/api/v1/resume/${id}`);
    return response.data;
};

export const updateResume = async (id, resumeData) => {
    const response = await axiosInstance.put(`/api/v1/resume/${id}`, resumeData);
    return response.data;
};