const USERS_API = 'https://jsonplaceholder.typicode.com/users';
const COMMENTS_API = 'https://jsonplaceholder.typicode.com/comments';

let allUsers = [];
let allComments = [];

document.addEventListener('DOMContentLoaded', () => {
    loadData();
});

async function loadData() {
    try {
        const [usersResponse, commentsResponse] = await Promise.all([
            fetch(USERS_API),
            fetch(COMMENTS_API)
        ]);

        if (!usersResponse.ok || !commentsResponse.ok) {
            throw new Error('Error al cargar los datos');
        }

        allUsers = await usersResponse.json();
        allComments = await commentsResponse.json();

        renderUsers();
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('usersContainer').innerHTML = `
            <div style="grid-column: 1/-1; padding: 40px; text-align: center; color: #dc2626;">
                <p>⚠️ Error al cargar la información. Por favor, intenta nuevamente.</p>
            </div>
        `;
    }
}

function renderUsers() {
    const container = document.getElementById('usersContainer');
    container.innerHTML = '';

    allUsers.forEach(user => {
        const card = document.createElement('div');
        card.className = 'card';
        card.onclick = () => showCommentsModal(user);

        const initials = user.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase();

        card.innerHTML = `
            <div class="row">
                <div class="avatar">${initials}</div>
                <div class="info">
                    <div class="name">${escapeHtml(user.name)}</div>
                    <div class="email">📧 ${escapeHtml(user.email)}</div>
                </div>
            </div>
            
            <div class="field">
                <span class="label">👤 Usuario:</span>
                <span class="value">@${escapeHtml(user.username)}</span>
            </div>
            
            <div class="field">
                <span class="label">📱 Teléfono:</span>
                <span class="value">${escapeHtml(user.phone)}</span>
            </div>
            
            <div class="field">
                <span class="label">🌐 Website:</span>
                <span class="value"><a href="http://${escapeHtml(user.website)}" target="_blank">${escapeHtml(user.website)}</a></span>
            </div>
            
            <div class="field">
                <span class="label">🏢 Empresa:</span>
                <span class="value">${escapeHtml(user.company.name)}</span>
            </div>
            
            <div class="field">
                <span class="label">📍 Ubicación:</span>
                <span class="value">${escapeHtml(user.address.city)}, ${escapeHtml(user.address.street)}</span>
            </div>
            
            <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #e2e8f0;">
                <button class="comments-btn" onclick="event.stopPropagation(); showCommentsModal(${user.id})">
                    💬 Ver Comentarios
                </button>
            </div>
        `;

        container.appendChild(card);
    });
}

// comentarios
function showCommentsModal(user) {
    const userId = typeof user === 'object' ? user.id : user;
    const userData = typeof user === 'object' ? user : allUsers.find(u => u.id === userId);
    
    const userComments = allComments.filter(c => c.postId <= userId && c.postId <= 10);
    
    const modal = document.getElementById('commentsModal');
    const modalTitle = document.getElementById('modalTitle');
    const commentsList = document.getElementById('commentsList');

    modalTitle.textContent = `💬 Comentarios de ${escapeHtml(userData.name)}`;
    commentsList.innerHTML = '';

    if (userComments.length === 0) {
        commentsList.innerHTML = '<p style="text-align: center; color: #64748b; padding: 20px;">No hay comentarios disponibles.</p>';
    } else {
        userComments.forEach(comment => {
            const commentDiv = document.createElement('div');
            commentDiv.className = 'comment';
            commentDiv.innerHTML = `
                <div class="comment-email">📧 ${escapeHtml(comment.email)}</div>
                <div class="comment-text">${escapeHtml(comment.body)}</div>
            `;
            commentsList.appendChild(commentDiv);
        });
    }

    modal.classList.add('active');
}

// Cerrar
function closeCommentsModal() {
    document.getElementById('commentsModal').classList.remove('active');
}

// Cerrar  al  hacer click fuera
document.addEventListener('click', (event) => {
    const modal = document.getElementById('commentsModal');
    if (event.target === modal) {
        closeCommentsModal();
    }
});

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
