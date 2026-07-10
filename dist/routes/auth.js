"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const router = (0, express_1.Router)();
router.get('/login', authController_1.authController.getLogin);
router.get('/callback', authController_1.authController.getCallback);
router.get('/logout', authController_1.authController.getLogout);
exports.default = router;
