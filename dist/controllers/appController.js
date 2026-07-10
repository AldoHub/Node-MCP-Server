"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appController = void 0;
exports.appController = {
    getHome: (req, res) => {
        const token = req.session?.accessToken;
        const userInfo = req.session?.userInfo;
        if (token) {
            // Use stored user info from session
            const userEmail = req.session?.userEmail || 'user@example.com';
            const userName = req.session?.userName || 'User';
            console.log('👤 Displaying user:', { userName, userEmail });
            res.send(`
            <html>
                <head>
                <title>Kinde Auth Test</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .container { max-width: 600px; margin: 0 auto; }
                    .success { background: #d4edda; border: 1px solid #c3e6cb; padding: 15px; border-radius: 5px; margin: 20px 0; }
                    .token-box { background: #f8f9fa; border: 1px solid #dee2e6; padding: 15px; border-radius: 5px; margin: 20px 0; }
                    .btn { display: inline-block; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 5px; }
                    .btn-primary { background: #007bff; color: white; }
                    .btn-success { background: #28a745; color: white; }
                    .btn-danger { background: #dc3545; color: white; }
                </style>
                </head>
                <body>
                <div class="container">
                    <h1>🎉 Already Authenticated!</h1>
                    <div class="success">
                    <strong>Welcome back, ${userName}!</strong><br>
                    Email: ${userEmail}<br>
                    Session persists across page refreshes.
                    </div>
                    
                    <h2>🔑 Your Access Token:</h2>
                    <div class="token-box">
                    <textarea id="accessToken" style="width: 100%; height: 100px; font-family: monospace; border: none; background: transparent;" readonly>${token}</textarea>
                    <button onclick="copyAccessToken()" style="margin-top: 10px; padding: 5px 10px;">Copy Access Token</button>
                    </div>
                    
                    <h2>🆔 Your ID Token (Use this with MCP server):</h2>
                    <div class="token-box">
                    <textarea id="idToken" style="width: 100%; height: 100px; font-family: monospace; border: none; background: transparent;" readonly>${req.session.idToken || 'No ID token available'}</textarea>
                    <button onclick="copyIdToken()" style="margin-top: 10px; padding: 5px 10px;">Copy ID Token</button>
                    </div>
                    
                    <h2>💳 Billing Management:</h2>
                    <p><a href="https://learnflowai.kinde.com/portal" target="_blank" class="btn btn-success">🔗 Manage Billing</a></p>
                    
                    <p>
                    <a href="/logout" class="btn btn-danger">Logout</a>
                    <a href="/" class="btn btn-primary">Refresh Page</a>
                    </p>
                </div>
                
                <script>
                    function copyAccessToken() {
                    document.getElementById('accessToken').select();
                    document.execCommand('copy');
                    alert('Access Token copied to clipboard!');
                    }
                    
                    function copyIdToken() {
                    document.getElementById('idToken').select();
                    document.execCommand('copy');
                    alert('ID Token copied to clipboard! Use this with the MCP server.');
                    }
                </script>
                </body>
            </html>
            `);
        }
        else {
            res.send(`
            <html>
                <head>
                <title>Kinde Auth Test</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .container { max-width: 600px; margin: 0 auto; }
                    .btn { display: inline-block; padding: 10px 20px; text-decoration: none; border-radius: 5px; background: #007bff; color: white; }
                </style>
                </head>
                <body>
                <div class="container">
                    <h1>Kinde Authentication Test</h1>
                    <p>Click the button below to login with Kinde:</p>
                    <a href="/auth/login" class="btn">Login with Kinde</a>
                </div>
                </body>
            </html>
            `);
        }
    }
};
