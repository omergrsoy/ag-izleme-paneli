const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const endpoints = {
  cihazlar: 'cihazlar',
  portlar: 'portlar',
  baglantilar: 'baglantilar',
  lldp: 'lldp',
  arp: 'arp',
  alarmlar: 'alarmlar',
  loglar: 'loglar',
  yedekler: 'yedekler',
  ayarlar: 'ayarlar'
};

async function request(endpoint) {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`);
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(body.message || `API isteği başarısız oldu (${response.status}).`);
  }

  return body;
}

// Bir kaynağın hatası diğer ekranlardaki veriyi engellememesi için istekler ayrı değerlendirilir.
export async function monitoringDataGetir() {
  const entries = Object.entries(endpoints);
  const results = await Promise.allSettled(entries.map(([, endpoint]) => request(endpoint)));
  const data = {};
  const failedResources = [];

  results.forEach((result, index) => {
    const [key] = entries[index];
    if (result.status === 'fulfilled') {
      data[key] = result.value;
    } else {
      data[key] = key === 'ayarlar' ? {} : [];
      failedResources.push(key);
    }
  });

  return { data, failedResources };
}

export { API_BASE_URL };
