const crypto = require('crypto');
const { sessions, users } = require('./store');

const SESSION_DURATION_MS = 30 * 60 * 1000;

function generateToken() {
    return crypto.randomBytes(32).toString('hex');
}

function createSession(userId) {
    const token = generateToken();
    const expiresAt = Date.now() + SESSION_DURATION_MS;
    sessions.set(token, { userId, expiresAt });
    return { token, maxAge: SESSION_DURATION_MS };
}

function requireAuth(req, res, next) {
    const token = req.cookies.session_id;

    if (!token) {
        return res.status(401).json({ error: 'Unauthorized: No session token provided' });
    }

    const session = sessions.get(token);

    if (!session) {
        return res.status(401).json({ error: 'Unauthorized: Invalid session token' });
    }

    if (Date.now() > session.expiresAt) {
        sessions.delete(token);
        return res.status(401).json({ error: 'Unauthorized: Session expired' });
    }

    req.userId = session.userId;
    next();
}

module.exports = {
    createSession,
    requireAuth,
    SESSION_DURATION_MS
};
