import React, { useState, useEffect, useCallback } from 'react';

const UserList = ({ users, onEdit, onDelete, loading, searchLoading, onFilterChange }) => {
  const [filters, setFilters] = useState({
    search: '',
    emailSearch: '',
    minAge: '',
    maxAge: '',
    gender: 'Все'
  });

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onFilterChange(filters);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [filters, onFilterChange]);

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  if (loading && users.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">
            <i className="bi bi-list-ul me-2"></i>
            Список пользователей
          </h5>
        </div>
        <div className="card-body text-center" style={{ padding: '4rem 2rem' }}>
          <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Загрузка...</span>
          </div>
          <p className="mt-2 text-muted">Загрузка пользователей...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="row align-items-center">
          <div className="col">
            <h5 className="mb-0">
              <i className="bi bi-list-ul me-2"></i>
              Список пользователей
            </h5>
          </div>
          <div className="col-auto">
            <span className="badge bg-primary" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
              <i className="bi bi-people me-1"></i>
              {users.length}
            </span>
          </div>
        </div>
        <div className="row g-2 mt-3">
          <div className="col-md-3">
            <div className="position-relative">
              <i className="bi bi-search position-absolute" style={{ top: '50%', left: '12px', transform: 'translateY(-50%)', color: 'rgba(255, 255, 255, 0.7)', zIndex: 10 }}></i>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Поиск по имени..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>
          <div className="col-md-3">
            <div className="position-relative">
              <i className="bi bi-envelope position-absolute" style={{ top: '50%', left: '12px', transform: 'translateY(-50%)', color: 'rgba(255, 255, 255, 0.7)', zIndex: 10 }}></i>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Поиск по email..."
                value={filters.emailSearch}
                onChange={(e) => handleFilterChange('emailSearch', e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>
          <div className="col-md-2">
            <input
              type="number"
              className="form-control form-control-sm"
              placeholder="Возраст от"
              min="0"
              max="150"
              value={filters.minAge}
              onChange={(e) => handleFilterChange('minAge', e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <input
              type="number"
              className="form-control form-control-sm"
              placeholder="Возраст до"
              min="0"
              max="150"
              value={filters.maxAge}
              onChange={(e) => handleFilterChange('maxAge', e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <select
              className="form-select form-select-sm"
              value={filters.gender}
              onChange={(e) => handleFilterChange('gender', e.target.value)}
            >
              <option value="Все">Все</option>
              <option value="Мужской">Мужской</option>
              <option value="Женский">Женский</option>
              <option value="Не указан">Не указан</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="card-body p-0 position-relative" style={{ minHeight: '400px' }}>
        {users.length === 0 && !searchLoading ? (
          <div className="text-center p-5">
            <i className="bi bi-inbox" style={{ fontSize: '4rem', color: '#dee2e6', marginBottom: '1rem' }}></i>
            <p className="text-muted mb-1" style={{ fontSize: '1.1rem' }}>Пользователи не найдены</p>
            <small className="text-muted">Добавьте первого пользователя с помощью формы слева</small>
          </div>
        ) : (
          <div className="table-responsive" style={{ opacity: searchLoading ? 0.7 : 1, transition: 'opacity 0.3s ease' }}>
            {searchLoading && (
              <div className="position-absolute" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 5 }}>
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Поиск...</span>
                </div>
              </div>
            )}
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th><i className="bi bi-hash me-1"></i>ID</th>
                  <th><i className="bi bi-person me-1"></i>Имя</th>
                  <th><i className="bi bi-envelope me-1"></i>Email</th>
                  <th><i className="bi bi-calendar-event me-1"></i>Возраст</th>
                  <th><i className="bi bi-gender-ambiguous me-1"></i>Пол</th>
                  <th><i className="bi bi-clock me-1"></i>Дата создания</th>
                  <th><i className="bi bi-gear me-1"></i>Действия</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td><strong>{user.id}</strong></td>
                    <td><strong>{user.name}</strong></td>
                    <td>
                      <a href={`mailto:${user.email}`} className="text-decoration-none">
                        <i className="bi bi-envelope me-1"></i>
                        {user.email}
                      </a>
                    </td>
                    <td>
                      {user.age ? (
                        <span className="badge bg-info">{user.age} лет</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      {user.gender && user.gender !== 'Не указан' ? (
                        <span className={`badge ${user.gender === 'Мужской' ? 'bg-primary' : 'bg-pink'}`}>
                          {user.gender === 'Мужской' ? <i className="bi bi-gender-male me-1"></i> : <i className="bi bi-gender-female me-1"></i>}
                          {user.gender}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      <small className="text-muted">
                        <i className="bi bi-calendar3 me-1"></i>
                        {new Date(user.created_at).toLocaleDateString('ru-RU', {
                          year: 'numeric',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </small>
                    </td>
                    <td>
                      <div className="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          className="btn btn-outline-primary"
                          onClick={() => onEdit(user)}
                          disabled={loading}
                          title="Редактировать"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          onClick={() => onDelete(user.id)}
                          disabled={loading}
                          title="Удалить"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(UserList);