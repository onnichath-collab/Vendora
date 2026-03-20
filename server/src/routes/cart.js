const express = require('express')
const router = express.Router()
const controller = require('../controllers/cart')

router.get('/:user_id', controller.getCart)
router.post('/', controller.addItem)
router.put('/', controller.updateQuantity)
router.delete('/', controller.removeItem)

module.exports = router