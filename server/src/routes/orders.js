const express = require('express')
const router = express.Router()
const controller = require('../controllers/orders')

router.get('/', controller.getAll)
router.get('/user/:user_id', controller.getByUser)
router.get('/:id', controller.getById)
router.post('/', controller.create)
router.put('/:id', controller.update)              // เพิ่มตรงนี้
router.patch('/:id/status', controller.updateStatus)
router.delete('/:id', controller.remove)

module.exports = router