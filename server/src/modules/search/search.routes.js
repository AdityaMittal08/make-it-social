const express = require('express');
const searchController = require('./search.controller');
const verifyJWT = require('../../middlewares/verifyJWT');

const router = express.Router();

router.use(verifyJWT);

router.get('/', searchController.search);

module.exports = router;
