const express = require('express');
const router = express.Router();
const leadController = require('../controllers/leadController');

// Lead Statistics Route (placed before :id to prevent collision)
router.get('/stats', leadController.getLeadStats);

// Lead CRUD Routes
router.post('/', leadController.createLead);
router.get('/', leadController.getLeads);
router.get('/:id', leadController.getLeadById);
router.put('/:id', leadController.updateLead);
router.delete('/:id', leadController.deleteLead);

module.exports = router;
