const express = require('express');
const controller = require('../controllers/applicationController');
const { validateObjectId, validateApplication } = require('../middleware/validate');

const router = express.Router();

router.route('/')
  .get(controller.getApplications)
  .post(validateApplication(false), controller.createApplication);

router.route('/:id')
  .get(validateObjectId, controller.getApplication)
  .put(validateObjectId, validateApplication(true), controller.updateApplication)
  .delete(validateObjectId, controller.deleteApplication);

module.exports = router;
