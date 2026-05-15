// auth.js - Система регистрации, логина и управления пользователями

class AuthSystem {
    constructor() {
        this.usersKey = 'tomore_users';
        this.currentUserKey = 'tomore_current_user';
        this.init();
    }

    init() {
        // Создаем администратора по умолчанию, если нет пользователей
        if (!localStorage.getItem(this.usersKey)) {
            const defaultUsers = [
                {
                    id: 'admin_1',
                    username: 'admin',
                    email: 'admin@tomore.ru',
                    password: this.hashPassword('admin123'),
                    role: 'admin',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem(this.usersKey, JSON.stringify(defaultUsers));
        }
    }

    hashPassword(password) {
        // Простое хеширование (в реальном проекте используйте bcrypt на сервере)
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    getUsers() {
        return JSON.parse(localStorage.getItem(this.usersKey)) || [];
    }

    saveUsers(users) {
        localStorage.setItem(this.usersKey, JSON.stringify(users));
    }

    getCurrentUser() {
        const userData = localStorage.getItem(this.currentUserKey);
        if (!userData) return null;
        try {
            return JSON.parse(userData);
        } catch {
            return null;
        }
    }

    setCurrentUser(user) {
        if (user) {
            localStorage.setItem(this.currentUserKey, JSON.stringify(user));
        } else {
            localStorage.removeItem(this.currentUserKey);
        }
    }

    register(username, email, password) {
        const users = this.getUsers();
        
        // Проверка существования пользователя
        if (users.find(u => u.username === username)) {
            return { success: false, message: 'Пользователь с таким именем уже существует' };
        }
        
        if (users.find(u => u.email === email)) {
            return { success: false, message: 'Пользователь с таким email уже существует' };
        }

        const newUser = {
            id: 'user_' + Date.now(),
            username: username,
            email: email,
            password: this.hashPassword(password),
            role: 'user',
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        this.saveUsers(users);
        
        // Автоматически входим после регистрации
        const { password: _, ...userWithoutPassword } = newUser;
        this.setCurrentUser(userWithoutPassword);
        
        return { success: true, message: 'Регистрация успешна!', user: userWithoutPassword };
    }

    login(usernameOrEmail, password) {
        const users = this.getUsers();
        const hashedPassword = this.hashPassword(password);
        
        const user = users.find(u => 
            (u.username === usernameOrEmail || u.email === usernameOrEmail) && 
            u.password === hashedPassword
        );
        
        if (!user) {
            return { success: false, message: 'Неверное имя пользователя/email или пароль' };
        }
        
        const { password: _, ...userWithoutPassword } = user;
        this.setCurrentUser(userWithoutPassword);
        
        return { success: true, message: 'Вход выполнен успешно!', user: userWithoutPassword };
    }

    logout() {
        this.setCurrentUser(null);
        return { success: true, message: 'Выход выполнен' };
    }

    isAdmin() {
        const user = this.getCurrentUser();
        return user && user.role === 'admin';
    }

    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    getAllUsers() {
        if (!this.isAdmin()) return [];
        const users = this.getUsers();
        return users.map(({ password, ...user }) => user);
    }

    deleteUser(userId) {
        if (!this.isAdmin()) return { success: false, message: 'Нет прав' };
        
        const users = this.getUsers();
        const currentUser = this.getCurrentUser();
        
        if (currentUser.id === userId) {
            return { success: false, message: 'Нельзя удалить самого себя' };
        }
        
        const filteredUsers = users.filter(u => u.id !== userId);
        this.saveUsers(filteredUsers);
        
        return { success: true, message: 'Пользователь удален' };
    }

    updateUserRole(userId, newRole) {
        if (!this.isAdmin()) return { success: false, message: 'Нет прав' };
        
        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.id === userId);
        
        if (userIndex === -1) return { success: false, message: 'Пользователь не найден' };
        
        if (users[userIndex].role === 'admin' && this.getCurrentUser().id !== userId) {
            return { success: false, message: 'Нельзя изменять роль другого администратора' };
        }
        
        users[userIndex].role = newRole;
        this.saveUsers(users);
        
        return { success: true, message: 'Роль обновлена' };
    }
}

// Создаем глобальный экземпляр
window.auth = new AuthSystem();

// Функции для UI
function showAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.add('show');
}

function closeAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.remove('show');
}

function switchToLogin() {
    document.getElementById('loginForm').classList.add('active');
    document.getElementById('registerForm').classList.remove('active');
    document.getElementById('loginTab').classList.add('active');
    document.getElementById('registerTab').classList.remove('active');
}

function switchToRegister() {
    document.getElementById('registerForm').classList.add('active');
    document.getElementById('loginForm').classList.remove('active');
    document.getElementById('registerTab').classList.add('active');
    document.getElementById('loginTab').classList.remove('active');
}

function handleLogin(e) {
    e.preventDefault();
    const usernameOrEmail = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!usernameOrEmail || !password) {
        showAuthError('Пожалуйста, заполните все поля');
        return;
    }
    
    const result = window.auth.login(usernameOrEmail, password);
    
    if (result.success) {
        showAuthSuccess('Вход выполнен!');
        setTimeout(() => {
            closeAuthModal();
            updateUIForAuth();
            location.reload();
        }, 1000);
    } else {
        showAuthError(result.message);
    }
}

function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('registerUsername').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    if (!username || !email || !password) {
        showAuthError('Пожалуйста, заполните все поля');
        return;
    }
    
    if (password !== confirmPassword) {
        showAuthError('Пароли не совпадают');
        return;
    }
    
    if (password.length < 4) {
        showAuthError('Пароль должен содержать минимум 4 символа');
        return;
    }
    
    if (!email.includes('@')) {
        showAuthError('Введите корректный email');
        return;
    }
    
    const result = window.auth.register(username, email, password);
    
    if (result.success) {
        showAuthSuccess('Регистрация успешна!');
        setTimeout(() => {
            closeAuthModal();
            updateUIForAuth();
            location.reload();
        }, 1000);
    } else {
        showAuthError(result.message);
    }
}

function handleLogout() {
    window.auth.logout();
    updateUIForAuth();
    location.reload();
}

function showAuthError(message) {
    const errorDiv = document.getElementById('authError');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 3000);
    }
}

function showAuthSuccess(message) {
    const errorDiv = document.getElementById('authError');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.color = '#84fab0';
        errorDiv.style.display = 'block';
        setTimeout(() => {
            errorDiv.style.display = 'none';
            errorDiv.style.color = '#ff6b6b';
        }, 3000);
    }
}

function updateUIForAuth() {
    const authBtn = document.getElementById('authBtn');
    const userInfo = document.getElementById('userInfo');
    const adminPanelLink = document.getElementById('adminPanelLink');
    
    if (window.auth.isAuthenticated()) {
        const user = window.auth.getCurrentUser();
        if (authBtn) authBtn.style.display = 'none';
        if (userInfo) {
            userInfo.style.display = 'flex';
            const userNameSpan = document.getElementById('userNameSpan');
            if (userNameSpan) userNameSpan.textContent = user.username;
        }
        if (adminPanelLink && window.auth.isAdmin()) {
            adminPanelLink.style.display = 'block';
        } else if (adminPanelLink) {
            adminPanelLink.style.display = 'none';
        }
    } else {
        if (authBtn) authBtn.style.display = 'flex';
        if (userInfo) userInfo.style.display = 'none';
        if (adminPanelLink) adminPanelLink.style.display = 'none';
    }
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    updateUIForAuth();
    
    // Закрытие модального окна при клике вне его
    const modal = document.getElementById('authModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeAuthModal();
        });
    }
});