/**
 * OpenWeather condition ids -> a small vocabulary the UI can style against.
 * Full id table: https://openweathermap.org/weather-conditions
 */
export function conditionKey(id, icon = '') {
  const night = icon.endsWith('n');
  if (id >= 200 && id < 300) return { key: 'thunder', night };
  if (id >= 300 && id < 400) return { key: 'drizzle', night };
  if (id >= 500 && id < 600) return { key: id >= 520 ? 'showers' : 'rain', night };
  if (id >= 600 && id < 700) return { key: 'snow', night };
  if (id === 781) return { key: 'tornado', night };
  if (id >= 700 && id < 800) return { key: 'mist', night };
  if (id === 800) return { key: 'clear', night };
  if (id === 801 || id === 802) return { key: 'partly', night };
  if (id === 803) return { key: 'cloudy', night };
  return { key: 'overcast', night };
}

/**
 * Ambient tint per condition. These only drive a low-opacity glow behind the
 * page — the readable surfaces stay on the neutral tokens, so contrast never
 * depends on the weather.
 */
const TINTS = {
  clear: { day: ['#f2a33c', '#e2652f'], night: ['#3b5bb5', '#1d2a63'] },
  partly: { day: ['#5aa9e6', '#3c6fc4'], night: ['#3d5486', '#232f57'] },
  cloudy: { day: ['#7d94ad', '#4f6478'], night: ['#3b465a', '#242b38'] },
  overcast: { day: ['#6c7c8c', '#48545f'], night: ['#343c49', '#20252d'] },
  rain: { day: ['#4a7fb5', '#2c4a72'], night: ['#2f4666', '#1a2740'] },
  showers: { day: ['#4a7fb5', '#2c4a72'], night: ['#2f4666', '#1a2740'] },
  drizzle: { day: ['#6699c4', '#3f6288'], night: ['#35506e', '#1e2c42'] },
  thunder: { day: ['#6a5f9c', '#3a3260'], night: ['#443a76', '#211c3c'] },
  snow: { day: ['#8fb6d6', '#5d84a6'], night: ['#42566e', '#252f3d'] },
  mist: { day: ['#93a2ab', '#5f6d76'], night: ['#3a444c', '#232a30'] },
  tornado: { day: ['#6b6f78', '#3d4048'], night: ['#3a3d45', '#212328'] },
};

export function conditionTint(id, icon) {
  const { key, night } = conditionKey(id, icon);
  const set = TINTS[key] || TINTS.cloudy;
  return night ? set.night : set.day;
}

/** Short headline used under the temperature when the API text is clumsy. */
export function conditionHeadline(id, description) {
  if (id === 800) return 'Clear sky';
  if (id === 801) return 'Mostly sunny';
  if (id === 804) return 'Overcast';
  return description.charAt(0).toUpperCase() + description.slice(1);
}
