const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_BASE_URL;

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_BASE_URL}/api/auth/login`,
    REGISTER: `${API_BASE_URL}/api/auth/register`,
    ME: `${API_BASE_URL}/api/auth/me`,
    GOOGLE: `${API_BASE_URL}/api/auth/google`,
    GITHUB: `${API_BASE_URL}/api/auth/github`,
    TWITTER: `${API_BASE_URL}/api/auth/twitter`,
    INSTAGRAM: `${API_BASE_URL}/api/auth/instagram`,
  },

  UPLOAD: {
    SINGLE: `${API_BASE_URL}/api/uploads/upload`,
    CREATE_SEND: `${API_BASE_URL}/api/uploads/create-send`,
    UPDATE_TRANSACTION: (transactionId) => `${API_BASE_URL}/api/uploads/${transactionId}`,
    UPDATE_PUBLIC: (transactionId) => `${API_BASE_URL}/api/uploads/public/${transactionId}`,
    DELETE_PUBLIC: (transactionId) => `${API_BASE_URL}/api/uploads/public/${transactionId}`,
},

RECEIVE: {
    GET_PAGE: (accessToken) => `${API_BASE_URL}/api/receive/${accessToken}`,
    PAYMENT_CLAIMED: (accessToken) => `${API_BASE_URL}/api/receive/${accessToken}/payment-claimed`,
},

PROFILE: {
    GET: `${API_BASE_URL}/api/profile`,
    GET_USERNAME: (userName) => `${API_BASE_URL}/api/profile/${userName}`,
    UPDATE: `${API_BASE_URL}/api/profile/edit`,
},

DASHBOARD: {
    GET: `${API_BASE_URL}/api/analytics`,
},

FILES: {
    GET_ALL: `${API_BASE_URL}/api/files`,
    REQUEST_DOWNLOAD: (id) => `${API_BASE_URL}/api/files/${id}/request-download`,
    CONFIRM_DOWNLOAD: (id) => `${API_BASE_URL}/api/files/${id}/confirm-download`,
    SET_PERMISSION: (id) => `${API_BASE_URL}/api/files/recipient/${id}/permission`,
    PUBLIC_FILE: (transactionId) => `${API_BASE_URL}/api/uploads/public/${transactionId}`,
    MANAGE_PUBLIC: (transactionId) => `${API_BASE_URL}/api/uploads/public/${transactionId}/manage`,
    CLAIM_PUBLIC:    (tid) => `${API_BASE_URL}/api/files/${tid}/claim-payment`,
    CHECK_MY_CLAIM:  (tid) => `${API_BASE_URL}/api/files/${tid}/my-claim`,
},
};

export default API_BASE_URL;