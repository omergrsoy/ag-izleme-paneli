// src/services/apiService.js

const API_BASE_URL = 'http://localhost:3001/api';

export const apiIstegiYap = async (endpoint, method = 'GET', bodyData = null) => {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (bodyData) {
      options.body = JSON.stringify(bodyData);
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    if (!response.ok) {
      throw new Error(`API Hatası: ${response.statusText}`);
    }
    // Eğer DELETE isteği ise ve boş dönerse hata vermemesi için kontrol
    const text = await response.text();
    return text ? JSON.parse(text) : { success: true };
  } catch (error) {
    console.error(`API İsteği Başarısız [${method} ${endpoint}]:`, error);
    throw error;
  }
};