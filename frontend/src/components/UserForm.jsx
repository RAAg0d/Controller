import React, { useState, useEffect } from 'react';

const UserForm = ({ onSubmit, editingUser, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    gender: 'Не указан'
  });

  useEffect(() => {
    if (editingUser) {
      setFormData({
        name: editingUser.name || '',
        email: editingUser.email || '',
        age: editingUser.age || '',
        gender: editingUser.gender || 'Не указан'
      });
    } else {
      setFormData({
        name: '',
        email: '',
        age: '',
        gender: 'Не указан'
      });
    }
  }, [editingUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Поле "Имя" обязательно для заполнения');
      return;
    }
    
    if (!formData.email.trim()) {
      alert('Поле "Email" обязательно для заполнения');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      alert('Введите корректный email адрес');
      return;
    }

    if (formData.age && (isNaN(formData.age) || formData.age < 0 || formData.age > 150)) {
      alert('Введите корректный возраст (от 0 до 150)');
      return;
    }

    onSubmit({
      name: formData.name.trim(),
      email: formData.email.trim(),
      age: formData.age ? parseInt(formData.age) : null,
      gender: formData.gender
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0">
          <i className={`bi ${editingUser ? 'bi-pencil-square' : 'bi-person-plus-fill'} me-2`}></i>
          {editingUser ? 'Редактировать пользователя' : 'Добавить нового пользователя'}
        </h5>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="name" className="form-label">
              <i className="bi bi-person me-1"></i>
              Имя <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Введите имя"
              required
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              <i className="bi bi-envelope me-1"></i>
              Email <span className="text-danger">*</span>
            </label>
            <input
              type="email"
              className="form-control"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Введите email"
              required
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="age" className="form-label">
              <i className="bi bi-calendar-event me-1"></i>
              Возраст
            </label>
            <input
              type="number"
              className="form-control"
              id="age"
              name="age"
              value={formData.age}
              onChange={handleChange}
              placeholder="Введите возраст"
              min="0"
              max="150"
              disabled={loading}
            />
          </div>

          <div className="mb-4">
            <label htmlFor="gender" className="form-label">
              <i className="bi bi-gender-ambiguous me-1"></i>
              Пол
            </label>
            <select
              className="form-select"
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="Не указан">Не указан</option>
              <option value="Мужской">Мужской</option>
              <option value="Женский">Женский</option>
            </select>
          </div>

          <div className="d-grid gap-2 d-md-flex justify-content-md-end">
            {editingUser && (
              <button
                type="button"
                className="btn btn-secondary me-md-2"
                onClick={onCancel}
                disabled={loading}
              >
                <i className="bi bi-x-circle me-1"></i>
                Отмена
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Сохранение...
                </>
              ) : (
                <>
                  <i className={`bi ${editingUser ? 'bi-check-circle' : 'bi-plus-circle'} me-1`}></i>
                  {editingUser ? 'Обновить' : 'Добавить'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default React.memo(UserForm);