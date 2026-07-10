"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_session_1 = __importDefault(require("express-session"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_1 = __importDefault(require("./routes/auth"));
const routes_1 = __importDefault(require("./routes/routes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = 3000;
// Add session middleware
app.use((0, express_session_1.default)({
    secret: process.env.JWT_SECRET || 'your_jwt_secret_key',
    resave: true,
    saveUninitialized: true,
    cookie: {
        secure: false,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        httpOnly: true, // More secure
        sameSite: 'lax' // Better for localhost
    }
}));
app.use('/auth', auth_1.default);
app.use('/', routes_1.default);
app.listen(PORT, () => {
    console.log(`🚀 Kinde Auth Server running at http://localhost:${PORT}`);
    console.log('📋 Open your browser and go to http://localhost:3000');
    console.log('🔐 Login with your Kinde account to get a real JWT token');
});
