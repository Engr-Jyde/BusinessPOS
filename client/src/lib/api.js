const BASE = import.meta.env.VITE_API_URL || ''

export const api = {
  get: (path) =>
    fetch(`${BASE}${path}`, { headers: getHeaders(), cache: 'no-store' }).then(handleResponse),

  post: (path, body) =>
    fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleResponse),

  put: (path, body) =>
    fetch(`${BASE}${path}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleResponse),

  delete: (path) =>
    fetch(`${BASE}${path}`, {
      method: 'DELETE',
      headers: getHeaders(),
    }).then(handleResponse),

  upload: (path, formData) =>
    fetch(`${BASE}${path}`, {
      method: 'POST',
      body: formData,
    }).then(handleResponse),
}

function getHeaders() {
  return { 'Content-Type': 'application/json' }
}

async function handleResponse(res) {
  if (!res.ok) {
    let message = 'Request failed'
    try {
      const data = await res.json()
      message = data.message || message
    } catch (e) {
      // response wasn't JSON
    }
    throw new Error(message)
  }
  return res.json()
}
