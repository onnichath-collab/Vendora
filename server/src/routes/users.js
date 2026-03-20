const express = require('express')
const router = express.Router()
const controller = require('../controllers/users')

router.get('/', controller.getAll)
router.get('/:id', controller.getById)
router.post('/register', controller.register)
router.post('/login', controller.login)
router.put('/:id', controller.update)      // เพิ่มตรงนี้
router.delete('/:id', controller.remove)

module.exports = router