const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/requireAuth');
const requireAuth = authMiddleware.requireAuth || authMiddleware;

router.use(requireAuth);

router.get('/', userController.getAllUsers);
router.get('/:empno/details', userController.getEmployeeDetails);
// ... existing routes
router.post('/', userController.createUser);
router.put('/:empno', userController.updateUser);
router.delete('/:empno', userController.deleteUser);
module.exports = router;