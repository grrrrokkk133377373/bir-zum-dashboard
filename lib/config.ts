// API Configuration
export const API_CONFIG = {
  // Base URL for API endpoints
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "https://bir-zum.uz",
  
  // API endpoints
  ENDPOINTS: {
    // Auth endpoints
    LOGIN: "/api/buyer/auth/login",
    VERIFY: "/api/buyer/auth/verify",
    REFRESH_TOKEN: "/api/buyer/auth/refresh",
    LOGOUT: "/api/buyer/auth/logout",
    
      // Admin Offer endpoints
  GET_ALL_OFFERS: "/api/admin/offer/all",
  GET_OFFER_BY_ID: "/api/admin/offer/{id}",
  CONFIRM_OFFER: "/api/admin/offer/confirm/{id}",
  REJECT_OFFER: "/api/admin/offer/reject/{id}",
  
  // Admin Deal endpoints
  GET_ALL_DEALS: "/api/admin/deal/all",
  GET_DEAL_BY_ID: "/api/admin/deal/{id}",
  BLOCK_DEAL: "/api/admin/deal/{id}/block",
  UNBLOCK_DEAL: "/api/admin/deal/{id}/unblock",
  CANCEL_DEAL: "/api/admin/deal/{id}/cancel",
  
  // Admin Category endpoints
  GET_ALL_CATEGORIES: "/api/admin/category/all",
  GET_CATEGORY_BY_ID: "/api/admin/category/{id}",
  CREATE_CATEGORY: "/api/admin/category/create",
  UPDATE_CATEGORY: "/api/admin/category/update/{id}",
  DELETE_CATEGORY: "/api/admin/category/delete/{id}",
  UPLOAD_CATEGORY_IMAGE: "/api/admin/category/image/upload",
  
  // Admin Sub-Category endpoints
  GET_ALL_SUB_CATEGORIES: "/api/admin/category/subCategory/all",
  GET_SUB_CATEGORY_BY_ID: "/api/admin/category/subCategory/{id}",
  GET_SUB_CATEGORIES_BY_CATEGORY: "/api/admin/category/subCategory/{categoryId}/all",
  CREATE_SUB_CATEGORY: "/api/admin/category/subCategory/create",
  UPDATE_SUB_CATEGORY: "/api/admin/category/subCategory/update/{id}",
  DELETE_SUB_CATEGORY: "/api/admin/category/subCategory/delete/{id}",
  
  // Admin User endpoints
  GET_ALL_USERS: "/api/admin/users/all",
  GET_USER_BY_ID: "/api/admin/users/{id}",
  CREATE_USER: "/api/admin/users/create",
  UPDATE_USER: "/api/admin/users/update/{id}",
  DELETE_USER: "/api/admin/users/delete/{id}",
  UPDATE_USER_STATUS: "/api/admin/users/{id}/status",
  BLOCK_USER: "/api/admin/users/{id}/block",
  UNBLOCK_USER: "/api/admin/users/{id}/unblock",
  },
  
  // Request timeout (in milliseconds)
  TIMEOUT: 10000,
  
  // Default headers
  DEFAULT_HEADERS: {
    "Content-Type": "application/json",
  },
} as const

// Helper function to get full API URL
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`
}

// Helper function to get auth headers
export const getAuthHeaders = (): Record<string, string> => {
  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null
  
  return {
    ...API_CONFIG.DEFAULT_HEADERS,
    ...(token && { Authorization: `Bearer ${token}` }),
  }
} 