const express = require('express');
const mysql = require('mysql2/promise');
require('dotenv').config();
const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
})

app.get('/', (req, res) => {
    res.send('API is running ');
});
app.get('/products', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM products;')
        res.status(200).json({
            result: true,
            msg: 'Get all Products Successfully',
            data: rows
        });
    } catch (err) {
        res.status(500).json({
            result: false,
            msg: 'Internal Server Error'
        })
    }
});

app.post('/product', async (req, res) => {

    try {
        let sql = 'insert into products (name, category, description) values (?, ?, ?)';
        let body = req.body;
        let data = [body.name, body.category, body.description]
        
        const [result] = await pool.query(sql, data)
        let [row] = await pool.query('SELECT * FROM products WHERE id = ?', [result.insertId])
        
        return res.status(200).json({
            result: true,
            msg: 'Create Product Successfully',
            data: row[0]
        })

    } catch (err) {
        res.status(500).json({ error: err.message });
    }

})

app.put('/product/:id', async (req, res) => {
    try {
        let sql = 'UPDATE products SET name = ?, category = ?, description = ? WHERE id = ?';
        let body = req.body;
        let data = [body.name, body.category, body.description, req.params.id];
        
        const [result] = await pool.query(sql, data);
        let [row] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);

        return res.status(200).json({
            result: true,
            msg: 'Updated Product Successfully',
            data: row[0]
        })

    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})


app.delete('/product/:id', async (req, res) => {
    try {
        let sql = 'DELETE FROM products WHERE id = ?';
        const [result] = await pool.query(sql, [req.params.id]);

        return res.status(200).json({
            result: true,
            msg: 'Product Deleted Successfully'
        })

    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
})