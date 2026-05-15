// admin.js - Панель администратора

class AdminPanel {
    constructor() {
        this.init();
    }

    init() {
        // Проверяем права администратора
        if (!window.auth.isAdmin()) {
            document.body.innerHTML = '<div style="text-align: center; padding: 100px; color: #fff; background: #000; min-height: 100vh;"><h1>Доступ запрещен</h1><p>У вас нет прав для просмотра этой страницы.</p><a href="/" style="color: #8fd3f4;">Вернуться на главную</a></div>';
            return;
        }
        
        this.loadUsers();
        this.setupEventListeners();
    }

    loadUsers() {
        const users = window.auth.getAllUsers();
        const tbody = document.getElementById('adminUsersTableBody');
        
        if (!tbody) return;
        
        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Нет пользователей</td></tr>';
            return;
        }
        
        tbody.innerHTML = users.map(user => `
            <tr>
                <td>${this.escapeHtml(user.username)}</td>
                <td>${this.escapeHtml(user.email)}</td>
                <td>
                    <span class="role-badge ${user.role === 'admin' ? 'role-admin' : 'role-user'}">
                        ${user.role === 'admin' ? 'Администратор' : 'Пользователь'}
                    </span>
                </td>
                <td>${new Date(user.createdAt).toLocaleDateString('ru-RU')}</td>
                <td>
                    <div class="admin-actions">
                        ${user.role !== 'admin' ? `
                            <button onclick="adminPanel.makeAdmin('${user.id}')" class="admin-btn admin-btn-make">Сделать админом</button>
                            <button onclick="adminPanel.deleteUser('${user.id}')" class="admin-btn admin-btn-delete">Удалить</button>
                        ` : `
                            <span class="admin-note">Системный администратор</span>
                        `}
                    </div>
                </td>
            </tr>
        `).join('');
        
        // Обновляем статистику
        document.getElementById('totalUsers').textContent = users.length;
        document.getElementById('adminCount').textContent = users.filter(u => u.role === 'admin').length;
        document.getElementById('userCount').textContent = users.filter(u => u.role === 'user').length;
    }

    setupEventListeners() {
        const logoutBtn = document.getElementById('adminLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                window.auth.logout();
                window.location.href = '/';
            });
        }
        
        const refreshBtn = document.getElementById('refreshUsersBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.loadUsers());
        }
    }

    makeAdmin(userId) {
        if (confirm('Сделать этого пользователя администратором?')) {
            const result = window.auth.updateUserRole(userId, 'admin');
            if (result.success) {
                this.loadUsers();
                this.showNotification('Роль обновлена', 'success');
            } else {
                this.showNotification(result.message, 'error');
            }
        }
    }

    deleteUser(userId) {
        if (confirm('Вы уверены, что хотите удалить этого пользователя?')) {
            const result = window.auth.deleteUser(userId);
            if (result.success) {
                this.loadUsers();
                this.showNotification('Пользователь удален', 'success');
            } else {
                this.showNotification(result.message, 'error');
            }
        }
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `admin-notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Инициализация при загрузке
let adminPanel;
document.addEventListener('DOMContentLoaded', () => {
    adminPanel = new AdminPanel();
    window.adminPanel = adminPanel;
});