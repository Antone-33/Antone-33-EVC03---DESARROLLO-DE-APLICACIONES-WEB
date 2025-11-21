const express = require('express')
const mysql = require('mysql2')
const app = express()
const port = 3000

app.use(express.json())

// Conexión a MySQL usando pool (más estable)
const db = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: "123456",
  database: 'fam'
}).promise()

// -----------------------------
//        LISTAR FAMILIAS
// -----------------------------
app.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM familias')
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error al listar familias' })
  }
})

// -----------------------------
//        LISTAR MIEMBROS
// -----------------------------
app.get('/miembros', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM miembros_familia')
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error al listar miembros' })
  }
})

// -----------------------------
//        CREAR FAMILIA
// -----------------------------
app.post('/api/familia', async (req, res) => {
  const { nombre } = req.body

  if (!nombre) {
    return res.status(400).json({ error: "El nombre es obligatorio" })
  }

  try {
    const [result] = await db.query(
      'INSERT INTO familias (nombre, total_miembros) VALUES (?, ?)',
      [nombre, 0]
    )
    res.status(201).json({ id: result.insertId, nombre })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error al crear familia' })
  }
})

// -----------------------------
//        CREAR MIEMBRO
// -----------------------------
app.post('/api/miembro', async (req, res) => {
  const { nombre_miembro, familia_id } = req.body

  if (!nombre_miembro || !familia_id) {
    return res.status(400).json({ error: "Datos incompletos" })
  }

  try {
    // Insertar miembro
    const [result] = await db.query(
      'INSERT INTO miembros_familia (nombre_miembro, familia_id) VALUES (?, ?)',
      [nombre_miembro, familia_id]
    )

    // Actualizar contador
    await db.query(
      'UPDATE familias SET total_miembros = total_miembros + 1 WHERE id = ?',
      [familia_id]
    )

    res.status(201).json({
      id: result.insertId,
      nombre_miembro,
      familia_id
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error al crear miembro' })
  }
})

// -----------------------------
//       ACTUALIZAR MIEMBRO
// -----------------------------
app.put('/api/miembros/:id', async (req, res) => {
  const { id } = req.params
  const { nombre_miembro, familia_id } = req.body

  if (!nombre_miembro || !familia_id) {
    return res.status(400).json({ error: 'Datos incompletos' })
  }

  try {
    const [result] = await db.query(
      'UPDATE miembros_familia SET nombre_miembro = ? WHERE id = ? AND familia_id = ?',
      [nombre_miembro, id, familia_id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Miembro no encontrado' })
    }

    res.json({ id, nombre_miembro })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error al actualizar miembro' })
  }
})

// -----------------------------
//        ELIMINAR MIEMBRO
// -----------------------------
app.delete('/api/miembros/:id', async (req, res) => {
  const { id } = req.params
  const { familia_id } = req.body

  if (!familia_id) {
    return res.status(400).json({ error:
