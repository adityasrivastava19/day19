# Secure Notes Web Application

A secure, full-stack notes application built with Node.js, Express, and Vanilla JavaScript.
This project demonstrates custom server-side session management without using JWT, OAuth, or third-party authentication libraries (like Passport.js).

## Features
- **Secure Authentication**: Uses `crypto.randomBytes` for high-entropy session tokens.
- **HTTP-Only Cookies**: Prevents XSS attacks from stealing session tokens.
- **Session Management**: Server-side token validation with expiry (30 minutes).
- **Per-User Data**: Notes are isolated by user context.
- **Premium UI**: Dark mode dashboard with responsive design.

## Security Decisions
1.  **No JWT**: JWTs are often used incorrectly for sessions. They cannot be easily invalidated server-side without a blacklist. We use opaque random tokens (Reference Tokens) stored on the server, allowing instant revocation (logout = delete from store).
2.  **HTTP-Only Cookies**: Tokens are sent via cookies with the `HttpOnly` flag, making them inaccessible to JavaScript (`document.cookie`). This mitigates the risk of token theft via XSS.
3.  **In-Memory Store**: For this educational project, data is stored in memory (`server/store.js`). **WARNING: Restarting the server wipes all users and notes.**

## Installation & Running

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Start Server**
    ```bash
    npm start
    ```

3.  **Access Application**
    Open [http://localhost:3000](http://localhost:3000)

## Default Users

There are no hardcoded users. Please use the **Sign Up** page to create an account.

## Project Structure
- `public/` - Static assets (HTML, CSS, JS) served to the client.
- `server/`
    - `server.js` - Express app entry point.
    - `auth.js` - Authentication middleware and session logic.
    - `store.js` - In-memory database.
