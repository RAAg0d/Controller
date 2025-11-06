import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import UserList from './UserList';
import UserForm from './UserForm';

const API_BASE_URL = 'http://localhost:5000/api';

const UserManager = () => {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async (filters = {}, isSearch = false) => {
    try {
      if (isSearch) {
        setSearchLoading(true);
      } else {
        setLoading(true);
      }
      
      const params = new URLSearchParams();
      
      if (filters.search) params.append('search', filters.search);
      if (filters.emailSearch) params.append('emailSearch', filters.emailSearch);
      if (filters.minAge) params.append('minAge', filters.minAge);
      if (filters.maxAge) params.append('maxAge', filters.maxAge);
      if (filters.gender && filters.gender !== 'Все') {
        params.append('gender', filters.gender);
      }
      
      const response = await axios.get(`${API_BASE_URL}/users?${params.toString()}`);
      setUsers(response.data);
      setError('');
    } catch (err) {
      setError('Ошибка при загрузке пользователей: ' + (err.response?.data?.error || err.message));
    } finally {
      if (isSearch) {
        setSearchLoading(false);
      } else {
        setLoading(false);
      }
    }
  }, []);

  const handleFilterChange = useCallback((filters) => {
    fetchUsers(filters, true);
  }, [fetchUsers]);

  const addUser = async (userData) => {
    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE_URL}/users`, userData);
      await fetchUsers({});
      setError('');
      return { success: true, message: response.data.message };
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message;
      setError('Ошибка при добавлении пользователя: ' + errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (id, userData) => {
    try {
      setLoading(true);
      const response = await axios.put(`${API_BASE_URL}/users/${id}`, userData);
      await fetchUsers({});
      setError('');
      return { success: true, message: response.data.message };
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message;
      setError('Ошибка при обновлении пользователя: ' + errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить этого пользователя?')) {
      return;
    }

    try {
      setLoading(true);
      await axios.delete(`${API_BASE_URL}/users/${id}`);
      await fetchUsers({});
      setError('');
    } catch (err) {
      setError('Ошибка при удалении пользователя: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (userData) => {
    if (editingUser) {
      const result = await updateUser(editingUser.id, userData);
      if (result.success) {
        setEditingUser(null);
      }
    } else {
      await addUser(userData);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
  };

  const handleCancel = () => {
    setEditingUser(null);
  };

  useEffect(() => {
    fetchUsers({});
  }, [fetchUsers]);

  return (
    <div>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row">
        <div className="col-md-6">
          <UserForm
            onSubmit={handleSubmit}
            editingUser={editingUser}
            onCancel={handleCancel}
            loading={loading}
          />
        </div>
        <div className="col-md-6">
          <UserList
            users={users}
            onEdit={handleEdit}
            onDelete={deleteUser}
            loading={loading}
            searchLoading={searchLoading}
            onFilterChange={handleFilterChange}
          />
        </div>
      </div>
    </div>
  );
};

export default React.memo(UserManager);