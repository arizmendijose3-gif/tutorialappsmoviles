// Sistema de autenticación completo y funcional
class AuthSystem {
    constructor() {
        this.dbName = 'AppTutorialDB';
        this.version = 1;
        this.initDB();
    }

    async initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);
            
            request.onerror = () => {
                console.error('Error al abrir la base de datos:', request.error);
                reject(request.error);
            };
            
            request.onsuccess = () => {
                console.log('✅ Base de datos abierta correctamente');
                const db = request.result;
                resolve(db);
            };
            
            request.onupgradeneeded = (event) => {
                console.log('🔄 Actualizando base de datos...');
                const db = event.target.result;
                
                // Eliminar el object store si existe (para limpiar)
                if (db.objectStoreNames.contains('users')) {
                    db.deleteObjectStore('users');
                }
                
                // Crear nuevo object store
                const store = db.createObjectStore('users', { keyPath: 'email' });
                store.createIndex('email', 'email', { unique: true });
                console.log('✅ Object store "users" creado');
                
                // Agregar usuario de prueba
                const transaction = event.target.transaction;
                const userStore = transaction.objectStore('users');
                const testUser = {
                    email: 'test@example.com',
                    password: '123456',
                    createdAt: new Date().toISOString(),
                    name: 'Usuario de Prueba'
                };
                
                const addRequest = userStore.add(testUser);
                addRequest.onsuccess = () => {
                    console.log('✅ Usuario de prueba creado:', testUser.email);
                };
                
                addRequest.onerror = (error) => {
                    console.error('Error al crear usuario de prueba:', error);
                };
            };
        });
    }

    async login(email, password) {
        try {
            console.log(`🔐 Intentando login para: ${email}`);
            
            if (!email || !password) {
                throw new Error('Por favor, completa todos los campos');
            }

            const db = await this.initDB();
            
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(['users'], 'readonly');
                const store = transaction.objectStore('users');
                const request = store.get(email);
                
                request.onsuccess = () => {
                    const user = request.result;
                    
                    if (!user) {
                        reject('❌ Usuario no encontrado. ¿Quieres registrarte?');
                        return;
                    }
                    
                    if (user.password !== password) {
                        reject('❌ Contraseña incorrecta');
                        return;
                    }
                    
                    // Login exitoso
                    const userInfo = {
                        email: user.email,
                        name: user.name || user.email,
                        createdAt: user.createdAt,
                        lastLogin: new Date().toISOString()
                    };
                    
                    localStorage.setItem('currentUser', JSON.stringify(userInfo));
                    console.log('✅ Login exitoso:', userInfo.email);
                    resolve(userInfo);
                };
                
                request.onerror = () => {
                    reject('❌ Error al buscar usuario en la base de datos');
                };
            });
            
        } catch (error) {
            console.error('Error en login:', error);
            throw new Error(error.message || 'Error desconocido en el login');
        }
    }

    async register(email, password, confirmPassword) {
        try {
            console.log(`📝 Intentando registrar: ${email}`);
            
            if (!email || !password) {
                throw new Error('Por favor, completa todos los campos');
            }
            
            if (password !== confirmPassword) {
                throw new Error('Las contraseñas no coinciden');
            }
            
            if (password.length < 6) {
                throw new Error('La contraseña debe tener al menos 6 caracteres');
            }
            
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                throw new Error('Por favor, ingresa un email válido');
            }

            const db = await this.initDB();
            
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(['users'], 'readwrite');
                const store = transaction.objectStore('users');
                
                // Verificar si el usuario ya existe
                const checkRequest = store.get(email);
                
                checkRequest.onsuccess = () => {
                    if (checkRequest.result) {
                        reject('❌ Este email ya está registrado');
                        return;
                    }
                    
                    // Crear nuevo usuario
                    const newUser = {
                        email: email,
                        password: password,
                        name: email.split('@')[0],
                        createdAt: new Date().toISOString(),
                        isActive: true
                    };
                    
                    const addRequest = store.add(newUser);
                    
                    addRequest.onsuccess = () => {
                        const userInfo = {
                            email: newUser.email,
                            name: newUser.name,
                            createdAt: newUser.createdAt,
                            lastLogin: new Date().toISOString()
                        };
                        
                        localStorage.setItem('currentUser', JSON.stringify(userInfo));
                        console.log('✅ Registro exitoso:', userInfo.email);
                        resolve(userInfo);
                    };
                    
                    addRequest.onerror = () => {
                        reject('❌ Error al guardar el usuario en la base de datos');
                    };
                };
                
                checkRequest.onerror = () => {
                    reject('❌ Error al verificar la existencia del usuario');
                };
            });
            
        } catch (error) {
            console.error('Error en registro:', error);
            throw new Error(error.message || 'Error desconocido en el registro');
        }
    }

    getCurrentUser() {
        try {
            const userData = localStorage.getItem('currentUser');
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            console.error('Error al obtener usuario actual:', error);
            return null;
        }
    }

    isLoggedIn() {
        return this.getCurrentUser() !== null;
    }

    logout() {
        const user = this.getCurrentUser();
        if (user) {
            console.log('👋 Cerrando sesión de:', user.email);
        }
        localStorage.removeItem('currentUser');
    }
}

// Manejo de la interfaz de usuario para login/registro
class AuthUI {
    constructor() {
        this.auth = new AuthSystem();
        this.init();
    }

    init() {
        this.setupLoginForm();
        this.setupRegisterForm();
        this.updateAuthUI();
        this.setupLogoutButton();
    }

    setupLoginForm() {
        const loginForm = document.getElementById('loginForm');
        if (!loginForm) return;

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            
            // Mostrar loading
            this.setLoadingState(submitBtn, true);
            
            try {
                await this.auth.login(email, password);
                this.showMessage('✅ ¡Login exitoso! Redirigiendo...', 'success');
                
                // Redirigir después de un breve delay
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
                
            } catch (error) {
                this.showMessage(error, 'error');
            } finally {
                this.setLoadingState(submitBtn, false);
            }
        });
    }

    setupRegisterForm() {
        const registerLink = document.getElementById('registerLink');
        if (!registerLink) return;

        registerLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.showRegisterModal();
        });
    }

    showRegisterModal() {
        const email = prompt('📧 Ingresa tu email para registrarte:');
        if (!email) return;

        const password = prompt('🔒 Ingresa tu contraseña (mínimo 6 caracteres):');
        if (!password) return;

        const confirmPassword = prompt('🔒 Confirma tu contraseña:');
        if (!confirmPassword) return;

        try {
            this.auth.register(email, password, confirmPassword)
                .then(user => {
                    alert(`🎉 ¡Registro exitoso!\n\nAhora puedes iniciar sesión con:\nEmail: ${user.email}\nContraseña: ${password}`);
                    
                    // Auto-completar el formulario de login si existe
                    const emailInput = document.getElementById('email');
                    if (emailInput) {
                        emailInput.value = email;
                    }
                })
                .catch(error => {
                    alert(error);
                });
        } catch (error) {
            alert(error);
        }
    }

    setupLogoutButton() {
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.auth.logout();
                window.location.href = 'index.html';
            });
        }
    }

    updateAuthUI() {
        const loginBtn = document.getElementById('loginBtn');
        const currentUser = this.auth.getCurrentUser();

        if (loginBtn) {
            if (currentUser) {
                // Usuario loggeado
                loginBtn.textContent = `👤 ${currentUser.name || currentUser.email}`;
                loginBtn.style.background = '#48bb78';
                loginBtn.onclick = () => {
                    window.location.href = 'dashboard.html';
                };
            } else {
                // Usuario no loggeado
                loginBtn.textContent = 'Iniciar Sesión';
                loginBtn.style.background = '#667eea';
                loginBtn.onclick = () => {
                    window.location.href = 'login.html';
                };
            }
        }
    }

    setLoadingState(button, isLoading) {
        if (!button) return;

        if (isLoading) {
            button.disabled = true;
            button.innerHTML = '⏳ Cargando...';
            button.classList.add('loading');
        } else {
            button.disabled = false;
            button.innerHTML = 'Iniciar Sesión';
            button.classList.remove('loading');
        }
    }

    showMessage(message, type = 'info') {
        // Intentar encontrar un contenedor de mensajes existente
        let messageContainer = document.getElementById('authMessage');
        
        if (!messageContainer) {
            // Crear contenedor de mensajes si no existe
            messageContainer = document.createElement('div');
            messageContainer.id = 'authMessage';
            messageContainer.style.cssText = `
                padding: 12px;
                margin: 10px 0;
                border-radius: 5px;
                text-align: center;
                font-weight: 500;
            `;
            
            // Insertar después del h2 o al principio del form
            const loginForm = document.getElementById('loginForm');
            if (loginForm) {
                loginForm.parentNode.insertBefore(messageContainer, loginForm);
            }
        }

        // Establecer estilo según el tipo
        const styles = {
            success: { background: '#c6f6d5', color: '#2d7d32', border: '1px solid #9ae6b4' },
            error: { background: '#fed7d7', color: '#c53030', border: '1px solid #feb2b2' },
            info: { background: '#bee3f8', color: '#2c5282', border: '1px solid #90cdf4' }
        };

        const style = styles[type] || styles.info;
        Object.assign(messageContainer.style, style);

        messageContainer.textContent = message;
        messageContainer.style.display = 'block';

        // Auto-ocultar después de 5 segundos
        if (type !== 'error') {
            setTimeout(() => {
                messageContainer.style.display = 'none';
            }, 5000);
        }
    }
}

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    window.authUI = new AuthUI();
});

// Exportar para uso global
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AuthSystem, AuthUI };
}