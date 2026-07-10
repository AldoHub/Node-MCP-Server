import express from 'express';
import session from 'express-session';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import routes from './routes/routes';
dotenv.config();

const app = express();
const PORT = 3000;

// Extend session interface to store kinde auth tokens and user info
declare module 'express-session' {
    interface SessionData {
      accessToken?: string;
      idToken?: string;
      userInfo?: any;
      userName?: string;
      userEmail?: string;
    }
}

// Add session middleware
app.use(session({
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


app.use('/auth', authRoutes);
app.use('/', routes);

app.listen(PORT, () => {
    console.log(`🚀 Kinde Auth Server running at http://localhost:${PORT}`);
    console.log('📋 Open your browser and go to http://localhost:3000');
    console.log('🔐 Login with your Kinde account to get a real JWT token');
});