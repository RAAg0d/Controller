const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Ошибка подключения к базе данных:', err.message);
  } else {
    console.log('Подключение к SQLite базе данных установлено');
  }
});


db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    age INTEGER,
    gender TEXT CHECK(gender IN ('Мужской', 'Женский', 'Не указан')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  
  db.run(`ALTER TABLE users ADD COLUMN gender TEXT CHECK(gender IN ('Мужской', 'Женский', 'Не указан')) DEFAULT 'Не указан'`, (err) => {
    if (err && !err.message.includes('duplicate column name')) {
      console.log('Колонка gender уже существует или произошла ошибка:', err.message);
    }
  });
});

app.get('/api/users', (req, res) => {
  const { search, emailSearch, minAge, maxAge, gender } = req.query;
  
  let query = 'SELECT * FROM users WHERE 1=1';
  let params = [];
  
  if (search) {
    query += ' AND (name LIKE ? OR email LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  
  if (emailSearch) {
    query += ' AND email LIKE ?';
    params.push(`%${emailSearch}%`);
  }
  
  if (minAge) {
    query += ' AND age >= ?';
    params.push(minAge);
  }
  
  if (maxAge) {
    query += ' AND age <= ?';
    params.push(maxAge);
  }

  if (gender && gender !== 'Все') {
    query += ' AND gender = ?';
    params.push(gender);
  }
  
  query += ' ORDER BY created_at DESC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.get('/api/users/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Пользователь не найден' });
      return;
    }
    res.json(row);
  });
});

app.post('/api/users', (req, res) => {
  const { name, email, age, gender } = req.body;
  
  if (!name || !email) {
    res.status(400).json({ error: 'Имя и email обязательны' });
    return;
  }

  db.run('INSERT INTO users (name, email, age, gender) VALUES (?, ?, ?, ?)', 
    [name, email, age, gender || 'Не указан'], function(err) {
    if (err) {
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        res.status(400).json({ error: 'Пользователь с таким email уже существует' });
      } else {
        res.status(500).json({ error: err.message });
      }
      return;
    }
    res.status(201).json({ 
      id: this.lastID, 
      name, 
      email, 
      age,
      gender: gender || 'Не указан',
      message: 'Пользователь успешно создан' 
    });
  });
});

app.put('/api/users/:id', (req, res) => {
  const id = req.params.id;
  const { name, email, age, gender } = req.body;
  
  if (!name || !email) {
    res.status(400).json({ error: 'Имя и email обязательны' });
    return;
  }

  db.run('UPDATE users SET name = ?, email = ?, age = ?, gender = ? WHERE id = ?', 
    [name, email, age, gender || 'Не указан', id], function(err) {
    if (err) {
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        res.status(400).json({ error: 'Пользователь с таким email уже существует' });
      } else {
        res.status(500).json({ error: err.message });
      }
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Пользователь не найден' });
      return;
    }
    res.json({ 
      id: parseInt(id), 
      name, 
      email, 
      age,
      gender: gender || 'Не указан',
      message: 'Пользователь успешно обновлен' 
    });
  });
});

app.delete('/api/users/:id', (req, res) => {
  const id = req.params.id;
  
  db.run('DELETE FROM users WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Пользователь не найден' });
      return;
    }
    res.json({ message: 'Пользователь успешно удален' });
  });
});

process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Соединение с базой данных закрыто');
    process.exit(0);
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});
