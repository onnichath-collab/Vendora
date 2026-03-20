require('dotenv').config()

const app = require('./src/app')
const { pool } = require('./src/config/db')

const port = process.env.PORT || 3000

app.listen(port, async () => {
  await pool.getConnection()
  console.log('http server run at ' + port)
})