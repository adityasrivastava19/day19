const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        handleAuth(e, '/api/login');
    });
}

const signupForm = document.getElementById('signupForm');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        handleAuth(e, '/api/signup');
    });
}

async function handleAuth(e, endpoint) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');

    errorMessage.textContent = '';

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            window.location.href = '/dashboard.html';
        } else {
            errorMessage.textContent = data.error || 'Authentication failed';
        }
    } catch (error) {
        errorMessage.textContent = 'An error occurred. Please try again.';
        console.error(error);
    }
}

async function initDashboard() {
    const logoutBtn = document.getElementById('logoutBtn');
    const noteForm = document.getElementById('noteForm');
    const userDisplay = document.getElementById('userDisplay');

    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await fetch('/api/logout', { method: 'POST' });
            window.location.href = '/login.html';
        });
    }

    if (noteForm) {
        noteForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const content = document.getElementById('noteContent').value;

            try {
                const response = await fetch('/api/note', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content })
                });

                if (response.ok) {
                    document.getElementById('noteContent').value = '';
                    loadNotes();
                } else {
                    alert('Failed to save note');
                }
            } catch (error) {
                console.error('Error saving note:', error);
            }
        });
    }

    try {
        const response = await fetch('/api/me');
        if (!response.ok) {
            throw new Error('Unauthorized');
        }
        const user = await response.json();
        if (userDisplay) userDisplay.textContent = `Logged in as ${user.username}`;

        loadNotes();
    } catch (error) {
        window.location.href = '/login.html';
    }
}

async function loadNotes() {
    const notesList = document.getElementById('notesList');
    if (!notesList) return;

    try {
        const response = await fetch('/api/notes');
        const notes = await response.json();

        notesList.innerHTML = '';

        if (notes.length === 0) {
            notesList.innerHTML = '<div class="empty-state">No notes found. Create one above!</div>';
            return;
        }

        notes.reverse().forEach(note => {
            const date = new Date(note.createdAt).toLocaleString();
            const noteEl = document.createElement('div');
            noteEl.className = 'note-card';
            noteEl.innerHTML = `
                <span class="note-date">${date}</span>
                <div class="note-content">${escapeHtml(note.content)}</div>
            `;
            notesList.appendChild(noteEl);
        });
    } catch (error) {
        console.error('Error loading notes:', error);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
