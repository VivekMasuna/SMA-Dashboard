import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response) {
            console.error('API Error:', error.response.data);
        } else if (error.request) {
            console.error('Network Error:', error.request);
        } else {
            console.error('Error:', error.message);
        }
        return Promise.reject(error);
    }
);

// Analytics API methods
export const analyticsAPI = {
    // Get dashboard statistics
    getDashboardStats: (days = 7) => {
        return api.get(`/analytics/dashboard?days=${days}`);
    },

    // Get trending hashtags
    getTrendingHashtags: (days = 7, limit = 20) => {
        return api.get(`/analytics/trending-hashtags?days=${days}&limit=${limit}`);
    },

    // Get user analytics
    getUserAnalytics: (days = 30) => {
        return api.get(`/analytics/user-analytics?days=${days}`);
    },

    // Get time series data
    getTimeSeriesData: (days = 30, groupBy = 'day') => {
        return api.get(`/analytics/time-series?days=${days}&groupBy=${groupBy}`);
    },

    // Get sentiment analysis (from analytics controller)
    getSentimentAnalysis: () => {
        return api.get('/analytics/sentiment-analysis');
    },

    // Get top posts
    getTopPosts: (days = 7, limit = 10, sortBy = 'engagement') => {
        return api.get(`/analytics/top-posts?days=${days}&limit=${limit}&sortBy=${sortBy}`);
    },

    // Get platform analytics
    getPlatformAnalytics: (days = 30) => {
        return api.get(`/analytics/platform-analytics?days=${days}`);
    },

    // Get comparison analytics
    getComparisonAnalytics: (period = 'week', metric = 'posts') => {
        return api.get(`/analytics/comparison?period=${period}&metric=${metric}`);
    },
};

// Posts API methods
export const postsAPI = {
    // Get all posts with pagination
    getPosts: (page = 1, limit = 10, search = '', sortBy = 'timestamp', sortOrder = 'desc') => {
        return api.get(`/posts?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}&sortBy=${sortBy}&sortOrder=${sortOrder}`);
    },

    // Get single post
    getPost: (id) => {
        return api.get(`/posts/${id}`);
    },

    // Create post
    createPost: (data) => {
        return api.post('/posts', data);
    },

    // Update post
    updatePost: (id, data) => {
        return api.put(`/posts/${id}`, data);
    },

    // Delete post
    deletePost: (id) => {
        return api.delete(`/posts/${id}`);
    },
};

// R Analytics API methods
export const rAnalyticsAPI = {
    // Get sentiment analysis from R script
    getSentiment: () => {
        return api.get('/r-analytics/sentiment');
    },

    // Get advanced analytics from R script
    getAdvancedAnalytics: () => {
        return api.get('/r-analytics/advanced-analytics');
    },
};

export default api;
