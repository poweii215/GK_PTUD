import { useEffect, useState } from 'react';
import { apiRequest, getImageUrl } from './api';

const emptyForm = { title: '', description: '', image: null };

function App() {
  const [mode, setMode] = useState('login');
  const [auth, setAuth] = useState({ username: '', email: '', password: '' });
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [photos, setPhotos] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [search, setSearch] = useState('');
  const [photoForm, setPhotoForm] = useState(emptyForm);
  const [editForm, setEditForm] = useState({ title: '', description: '' });
  const [message, setMessage] = useState('');

  const isLoggedIn = Boolean(token);

  const loadPhotos = async (query = '') => {
    if (!token) return;
    try {
      const result = await apiRequest(`/photos${query ? `?query=${encodeURIComponent(query)}` : ''}`, {}, token);
      setPhotos(result);
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    loadPhotos();
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const payload = mode === 'register'
        ? { username: auth.username, email: auth.email, password: auth.password }
        : { username: auth.username, password: auth.password };
      const data = await apiRequest(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      localStorage.setItem('token', data.access_token);
      setToken(data.access_token);
      setAuth({ username: '', email: '', password: '' });
      setMessage(mode === 'register' ? 'Đăng ký thành công' : 'Đăng nhập thành công');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setPhotos([]);
    setSelectedPhoto(null);
  };

  const uploadPhoto = async (e) => {
    e.preventDefault();
    if (!photoForm.image) {
      setMessage('Vui lòng chọn ảnh để tải lên');
      return;
    }
    const formData = new FormData();
    formData.append('title', photoForm.title);
    formData.append('description', photoForm.description);
    formData.append('image', photoForm.image);

    try {
      await apiRequest('/photos', { method: 'POST', body: formData }, token);
      setPhotoForm(emptyForm);
      await loadPhotos(search);
      setMessage('Upload ảnh thành công');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const viewPhoto = async (id) => {
    try {
      const photo = await apiRequest(`/photos/${id}`, {}, token);
      setSelectedPhoto(photo);
      setEditForm({ title: photo.title, description: photo.description || '' });
    } catch (error) {
      setMessage(error.message);
    }
  };

  const updatePhoto = async () => {
    if (!selectedPhoto) return;
    try {
      const updated = await apiRequest(`/photos/${selectedPhoto.id}`, {
        method: 'PUT',
        body: JSON.stringify(editForm),
      }, token);
      setSelectedPhoto(updated);
      await loadPhotos(search);
      setMessage('Cập nhật ảnh thành công');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deletePhoto = async (id) => {
    try {
      await apiRequest(`/photos/${id}`, { method: 'DELETE' }, token);
      if (selectedPhoto?.id === id) setSelectedPhoto(null);
      await loadPhotos(search);
      setMessage('Đã xóa ảnh');
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="container">
      <h1>📸 Personal Photo Library</h1>
      {message && <p className="message">{message}</p>}

      {!isLoggedIn ? (
        <form className="card" onSubmit={handleAuth}>
          <h2>{mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}</h2>
          <input
            placeholder="Username"
            value={auth.username}
            onChange={(e) => setAuth({ ...auth, username: e.target.value })}
            required
          />
          {mode === 'register' && (
            <input
              type="email"
              placeholder="Email"
              value={auth.email}
              onChange={(e) => setAuth({ ...auth, email: e.target.value })}
              required
            />
          )}
          <input
            type="password"
            placeholder="Password"
            value={auth.password}
            onChange={(e) => setAuth({ ...auth, password: e.target.value })}
            required
          />
          <button type="submit">{mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}</button>
          <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}
          </button>
        </form>
      ) : (
        <>
          <button onClick={logout}>Đăng xuất</button>

          <form className="card" onSubmit={uploadPhoto}>
            <h2>Upload ảnh</h2>
            <input
              placeholder="Tên ảnh"
              value={photoForm.title}
              onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
              required
            />
            <textarea
              placeholder="Mô tả"
              value={photoForm.description}
              onChange={(e) => setPhotoForm({ ...photoForm, description: e.target.value })}
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoForm({ ...photoForm, image: e.target.files?.[0] || null })}
              required
            />
            <button type="submit">Tải ảnh lên</button>
          </form>

          <div className="card">
            <h2>Danh sách ảnh</h2>
            <div className="search-row">
              <input
                placeholder="Tìm theo tên ảnh"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button onClick={() => loadPhotos(search)}>Tìm kiếm</button>
            </div>
            <ul className="photo-list">
              {photos.map((photo) => (
                <li key={photo.id}>
                  <span>{photo.title}</span>
                  <div>
                    <button onClick={() => viewPhoto(photo.id)}>Xem</button>
                    <button onClick={() => deletePhoto(photo.id)}>Xóa</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {selectedPhoto && (
            <div className="card">
              <h2>Chi tiết ảnh</h2>
              <img src={getImageUrl(selectedPhoto.image_url)} alt={selectedPhoto.title} className="preview" />
              <input
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              />
              <textarea
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
              <button onClick={updatePhoto}>Lưu chỉnh sửa</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
