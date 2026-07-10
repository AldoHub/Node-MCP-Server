"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const kinde_typescript_sdk_1 = require("@kinde-oss/kinde-typescript-sdk");
// Database connection
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const serverless_1 = require("@neondatabase/serverless");
const sql = (0, serverless_1.neon)(process.env.DATABASE_URL);
// Session manager factory
const createSessionManager = (req) => ({
    getSessionItem: async (key) => req.session?.[key],
    setSessionItem: async (key, value) => {
        if (!req.session)
            req.session = {};
        req.session[key] = value;
    },
    removeSessionItem: async (key) => {
        if (req.session)
            delete req.session[key];
    },
    destroySession: async () => {
        req.session = {};
    }
});
//kinde client
const kindeClient = (0, kinde_typescript_sdk_1.createKindeServerClient)(kinde_typescript_sdk_1.GrantType.AUTHORIZATION_CODE, {
    authDomain: process.env.KINDE_ISSUER_URL,
    clientId: process.env.KINDE_CLIENT_ID,
    clientSecret: process.env.KINDE_CLIENT_SECRET,
    redirectURL: 'http://localhost:3000/auth/callback',
    logoutRedirectURL: 'http://localhost:3000/auth/logout',
});
exports.authController = {
    getLogin: async (req, res) => {
        try {
            const sessionManager = createSessionManager(req);
            const loginUrl = await kindeClient.login(sessionManager);
            console.log('Login URL:', loginUrl.toString());
            res.redirect(loginUrl.toString());
        }
        catch (error) {
            console.error('Login error:', error);
            res.status(500).send('Login failed');
        }
    },
    getCallback: async (req, res) => {
        try {
            const sessionManager = createSessionManager(req);
            const fullUrl = `http://${req.headers.host}${req.url}`;
            // Extract the authorization code from the URL
            const url = new URL(fullUrl);
            const code = url.searchParams.get('code');
            if (!code) {
                return res.status(400).send('No authorization code received');
            }
            // Manually exchange the code for tokens
            const tokenResponse = await fetch(`${process.env.KINDE_ISSUER_URL}/oauth2/token`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    grant_type: 'authorization_code',
                    client_id: process.env.KINDE_CLIENT_ID,
                    client_secret: process.env.KINDE_CLIENT_SECRET,
                    code: code,
                    redirect_uri: 'http://localhost:3000/auth/callback',
                }),
            });
            const tokenData = await tokenResponse.json();
            console.log('Token response:', tokenData);
            if (tokenData.access_token) {
                // Store tokens in session for persistence
                req.session.accessToken = tokenData.access_token;
                req.session.idToken = tokenData.id_token;
                req.session.userInfo = tokenData;
                // Decode the ID token to get user info
                const idToken = tokenData.id_token;
                const user = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64').toString());
                console.log('👤 User info from ID token:', user);
                // Store user info in session for easy access
                req.session.userName = user.given_name || user.name || 'User';
                req.session.userEmail = user.email || 'user@example.com';
                // Automatically create user in database
                try {
                    const userId = user.sub;
                    const userName = user.given_name || user.name || 'User';
                    const userEmail = user.email || 'user@example.com';
                    // Check if user already exists
                    const existingUser = await sql `
              SELECT * FROM users WHERE user_id = ${userId}
            `;
                    if (existingUser.length === 0) {
                        // Create new user
                        await sql `
                INSERT INTO users (user_id, name, email, subscription_status, plan, free_todos_used)
                VALUES (${userId}, ${userName}, ${userEmail}, 'free', 'free', 0)
              `;
                        console.log('✅ User automatically created in database:', userName, userEmail);
                    }
                    else {
                        // Update existing user info
                        await sql `
                UPDATE users 
                SET name = ${userName}, email = ${userEmail}
                WHERE user_id = ${userId}
              `;
                        console.log('✅ User info updated in database:', userName, userEmail);
                    }
                }
                catch (error) {
                    console.log('⚠️ Could not auto-create user in database:', error);
                }
                // Redirect to home page after successful authentication
                res.redirect('/');
            }
            else {
                console.log('No access token received');
                res.status(400).send('Authentication failed - no access token received');
            }
        }
        catch (error) {
            console.error('Callback error:', error);
            res.status(500).send(`Authentication failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    },
    getLogout: async (req, res) => {
        try {
            // Clear the session
            req.session.destroy((err) => {
                if (err) {
                    console.log('Session destroy error:', err);
                }
                // Redirect to home page after logout
                res.redirect('/');
            });
        }
        catch (error) {
            console.error('Logout error:', error);
            res.status(500).send('Logout failed');
        }
    }
};
