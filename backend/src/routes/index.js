const express = require('express');
const { auth, requireRole } = require('../middleware/auth');

const authController = require('../controllers/authController');
const userController = require('../controllers/userController');
const categoryController = require('../controllers/categoryController');
const productController = require('../controllers/productController');
const customerController = require('../controllers/customerController');
const supplierController = require('../controllers/supplierController');
const purchaseController = require('../controllers/purchaseController');
const saleController = require('../controllers/saleController');
const dashboardController = require('../controllers/dashboardController');
const reportController = require('../controllers/reportController');
const settingsController = require('../controllers/settingsController');

const router = express.Router();

router.post('/auth/login', authController.login);
router.get('/auth/me', auth(), authController.me);

router.get('/dashboard', auth(), dashboardController.summary);

router.get('/users', auth(), requireRole('admin'), userController.list);
router.post('/users', auth(), requireRole('admin'), userController.create);
router.put('/users/:id', auth(), requireRole('admin'), userController.update);
router.delete('/users/:id', auth(), requireRole('admin'), userController.remove);

router.get('/categories', auth(), categoryController.list);
router.post('/categories', auth(), requireRole('admin'), categoryController.create);
router.put('/categories/:id', auth(), requireRole('admin'), categoryController.update);
router.delete('/categories/:id', auth(), requireRole('admin'), categoryController.remove);

router.get('/products', auth(), productController.list);
router.get('/products/:id', auth(), productController.getOne);
router.post('/products', auth(), requireRole('admin'), productController.create);
router.put('/products/:id', auth(), requireRole('admin'), productController.update);
router.delete('/products/:id', auth(), requireRole('admin'), productController.remove);

router.get('/customers', auth(), customerController.list);
router.post('/customers', auth(), customerController.create);
router.put('/customers/:id', auth(), customerController.update);
router.delete('/customers/:id', auth(), requireRole('admin'), customerController.remove);

router.get('/suppliers', auth(), supplierController.list);
router.post('/suppliers', auth(), requireRole('admin'), supplierController.create);
router.put('/suppliers/:id', auth(), requireRole('admin'), supplierController.update);
router.delete('/suppliers/:id', auth(), requireRole('admin'), supplierController.remove);

router.get('/purchases', auth(), purchaseController.list);
router.get('/purchases/:id', auth(), purchaseController.getOne);
router.post('/purchases', auth(), requireRole('admin'), purchaseController.create);

router.get('/sales', auth(), saleController.list);
router.get('/sales/:id', auth(), saleController.getOne);
router.post('/sales', auth(), saleController.create);

router.get('/reports/sales', auth(), reportController.salesReport);
router.get('/reports/products', auth(), reportController.productSalesReport);
router.get('/reports/stock', auth(), reportController.stockReport);

router.get('/settings', auth(), settingsController.get);
router.put('/settings', auth(), requireRole('admin'), settingsController.update);

module.exports = router;
