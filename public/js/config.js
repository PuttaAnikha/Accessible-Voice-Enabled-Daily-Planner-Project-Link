// Dynamic API URL Configuration
const getApiUrl = (endpoint) => {
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const isFileProtocol = window.location.protocol === 'file:';
  
  // If we're on port 5000, we're being served by the backend itself, use relative paths.
  if (window.location.port === '5000') {
    return endpoint;
  }

  // If we're on localhost but a different port (like 5500) or using file protocol,
  // we need to point to the backend explicitly.
  if (isLocalhost || isFileProtocol) {
    return `http://localhost:5000${endpoint}`;
  }

  // Otherwise (e.g. deployed on a server), assume relative paths work.
  return endpoint;
};
