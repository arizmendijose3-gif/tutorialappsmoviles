// Gestión de servicios y notificaciones
class ServiceManager {
    constructor() {
        this.notificationPermission = null;
        this.backgroundTasks = new Map();
        this.checkNotificationPermission();
    }

    checkNotificationPermission() {
        if ('Notification' in window) {
            this.notificationPermission = Notification.permission;
            console.log('🔔 Permiso de notificaciones:', this.notificationPermission);
        } else {
            console.warn('⚠️ Las notificaciones no son soportadas en este navegador');
        }
    }

    async requestNotificationPermission() {
        if (!('Notification' in window)) {
            throw new Error('Las notificaciones no son soportadas en este navegador');
        }

        try {
            const permission = await Notification.requestPermission();
            this.notificationPermission = permission;
            console.log('🔔 Permiso de notificaciones:', permission);
            return permission;
        } catch (error) {
            throw new Error('Error al solicitar permiso: ' + error.message);
        }
    }

    showNotification(title, options = {}) {
        if (this.notificationPermission !== 'granted') {
            throw new Error('Permiso de notificaciones no concedido');
        }

        const notificationOptions = {
            body: options.body || 'Notificación de prueba del tutorial',
            icon: options.icon || '/icons/icon-192.png',
            badge: options.badge || '/icons/icon-192.png',
            tag: options.tag || 'tutorial-notification',
            requireInteraction: options.requireInteraction || false,
            ...options
        };

        const notification = new Notification(title, notificationOptions);
        
        notification.onclick = () => {
            console.log('🔔 Notificación clickeada');
            window.focus();
            notification.close();
        };

        return notification;
    }

    simulateBackgroundTask(taskId, duration = 5000) {
        return new Promise((resolve) => {
            const startTime = Date.now();
            let progress = 0;
            
            const task = {
                id: taskId,
                startTime: startTime,
                status: 'running',
                progress: 0
            };
            
            this.backgroundTasks.set(taskId, task);
            
            const interval = setInterval(() => {
                const elapsed = Date.now() - startTime;
                progress = (elapsed / duration) * 100;
                
                task.progress = Math.min(progress, 100);
                task.status = progress >= 100 ? 'completed' : 'running';
                
                // Actualizar UI
                this.updateBackgroundTaskUI(taskId, task);
                
                if (progress >= 100) {
                    clearInterval(interval);
                    task.status = 'completed';
                    this.backgroundTasks.set(taskId, task);
                    
                    // Mostrar notificación cuando termine
                    if (this.notificationPermission === 'granted') {
                        this.showNotification('✅ Tarea completada', {
                            body: `La tarea "${taskId}" se ha completado exitosamente`,
                            requireInteraction: true
                        });
                    }
                    
                    resolve(task);
                }
            }, 100);
        });
    }

    updateBackgroundTaskUI(taskId, task) {
        const resultElement = document.getElementById('backgroundResult');
        if (!resultElement) return;

        const progressBar = `
            <div style="background: #edf2f7; height: 20px; border-radius: 10px; overflow: hidden; margin: 10px 0;">
                <div style="background: linear-gradient(90deg, #48bb78, #38a169); height: 100%; width: ${task.progress}%; transition: width 0.3s;"></div>
            </div>
        `;

        resultElement.innerHTML = `
            <div style="background: #f7fafc; padding: 1rem; border-radius: 8px; border: 1px solid #e2e8f0;">
                <strong>🔄 Tarea en segundo plano: ${taskId}</strong><br>
                Estado: <span style="color: ${task.status === 'running' ? '#dd6b20' : '#38a169'}">${task.status === 'running' ? 'Ejecutándose...' : 'Completada'}</span><br>
                Progreso: ${task.progress.toFixed(1)}%<br>
                ${progressBar}
                <div style="font-size: 0.8rem; color: #666; margin-top: 0.5rem;">
                    ID: ${taskId} | Iniciada: ${new Date(task.startTime).toLocaleTimeString()}
                </div>
            </div>
        `;
    }

    simulateContentProvider() {
        const mockData = {
            users: [
                { id: 1, name: 'Juan Pérez', email: 'juan@example.com', role: 'admin' },
                { id: 2, name: 'María García', email: 'maria@example.com', role: 'user' },
                { id: 3, name: 'Carlos López', email: 'carlos@example.com', role: 'user' }
            ],
            settings: {
                theme: 'dark',
                language: 'es',
                notifications: true
            },
            timestamp: new Date().toISOString()
        };

        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData);
            }, 1500);
        });
    }

    showCloudServicesComparison() {
        const services = {
            'Firebase': {
                provider: 'Google',
                pricing: 'Freemium',
                features: ['Auth', 'Database', 'Storage', 'Hosting'],
                bestFor: 'Startups y proyectos pequeños'
            },
            'AWS Amplify': {
                provider: 'Amazon',
                pricing: 'Pay-per-use',
                features: ['Full-stack', 'CI/CD', 'Hosting', 'APIs'],
                bestFor: 'Empresas y aplicaciones escalables'
            },
            'Azure Mobile Apps': {
                provider: 'Microsoft',
                pricing: 'Enterprise',
                features: ['Enterprise', 'Security', 'Integration', 'Analytics'],
                bestFor: 'Aplicaciones empresariales'
            },
            'Google Cloud': {
                provider: 'Google',
                pricing: 'Pay-per-use',
                features: ['Infrastructure', 'ML', 'Analytics', 'Storage'],
                bestFor: 'Aplicaciones que requieren gran escala'
            }
        };

        let comparisonHTML = '<div style="display: grid; gap: 1rem; margin-top: 1rem;">';
        
        Object.entries(services).forEach(([name, service]) => {
            comparisonHTML += `
                <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 4px solid #667eea;">
                    <h4 style="margin: 0 0 0.5rem 0; color: #2d3748;">${name}</h4>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.9rem;">
                        <div><strong>Proveedor:</strong> ${service.provider}</div>
                        <div><strong>Precio:</strong> ${service.pricing}</div>
                        <div><strong>Mejor para:</strong> ${service.bestFor}</div>
                        <div><strong>Características:</strong> ${service.features.join(', ')}</div>
                    </div>
                </div>
            `;
        });
        
        comparisonHTML += '</div>';
        
        return comparisonHTML;
    }
}

// Configuración de event listeners para servicios
document.addEventListener('DOMContentLoaded', function() {
    const serviceManager = new ServiceManager();
    window.serviceManager = serviceManager;

    // Notificaciones - Probar notificación
    const testNotificationBtn = document.getElementById('testNotification');
    if (testNotificationBtn) {
        testNotificationBtn.addEventListener('click', async () => {
            try {
                if (serviceManager.notificationPermission !== 'granted') {
                    await serviceManager.requestNotificationPermission();
                }
                
                if (serviceManager.notificationPermission === 'granted') {
                    serviceManager.showNotification('🎉 ¡Hola!', {
                        body: 'Esta es una notificación de prueba del tutorial de desarrollo de apps.',
                        requireInteraction: true
                    });
                } else {
                    alert('🔔 Permiso de notificaciones denegado. No se pueden mostrar notificaciones.');
                }
            } catch (error) {
                alert('❌ Error: ' + error.message);
            }
        });
    }

    // Notificaciones - Solicitar permiso
    const requestPermissionBtn = document.getElementById('requestPermission');
    if (requestPermissionBtn) {
        requestPermissionBtn.addEventListener('click', async () => {
            try {
                const permission = await serviceManager.requestNotificationPermission();
                alert(`🔔 Permiso de notificaciones: ${permission}`);
            } catch (error) {
                alert('❌ Error: ' + error.message);
            }
        });
    }

    // Tarea en segundo plano
    const demoBackgroundBtn = document.getElementById('demoBackground');
    if (demoBackgroundBtn) {
        demoBackgroundBtn.addEventListener('click', async () => {
            try {
                const taskId = 'procesamiento-datos-' + Date.now();
                await serviceManager.simulateBackgroundTask(taskId, 5000);
            } catch (error) {
                console.error('Error en tarea background:', error);
            }
        });
    }

    // Content Provider
    const demoContentProviderBtn = document.getElementById('demoContentProvider');
    if (demoContentProviderBtn) {
        demoContentProviderBtn.addEventListener('click', async () => {
            try {
                const resultElement = document.getElementById('contentProviderResult');
                if (resultElement) {
                    resultElement.innerHTML = '<div style="color: #4299e1;">🔄 Simulando Content Provider...</div>';
                }
                
                demoContentProviderBtn.disabled = true;
                demoContentProviderBtn.textContent = '⏳ Cargando datos...';
                
                const data = await serviceManager.simulateContentProvider();
                
                if (resultElement) {
                    resultElement.innerHTML = `
                        <div style="background: #e6fffa; padding: 1rem; border-radius: 8px; border: 1px solid #9ae6b4;">
                            <strong>✅ Datos del Content Provider:</strong>
                            <pre style="background: white; padding: 1rem; border-radius: 4px; margin-top: 0.5rem; overflow: auto; font-size: 0.8rem;">${JSON.stringify(data, null, 2)}</pre>
                        </div>
                    `;
                }
                
                demoContentProviderBtn.disabled = false;
                demoContentProviderBtn.textContent = 'Simular Content Provider';
                
            } catch (error) {
                console.error('Error en content provider:', error);
                const resultElement = document.getElementById('contentProviderResult');
                if (resultElement) {
                    resultElement.innerHTML = `<div style="color: #e53e3e;">❌ Error: ${error.message}</div>`;
                }
                demoContentProviderBtn.disabled = false;
                demoContentProviderBtn.textContent = 'Simular Content Provider';
            }
        });
    }

    // Servicios en la nube
    const showCloudServicesBtn = document.getElementById('showCloudServices');
    if (showCloudServicesBtn) {
        showCloudServicesBtn.addEventListener('click', () => {
            const comparisonHTML = serviceManager.showCloudServicesComparison();
            
            // Crear modal para mostrar la comparación
            const modal = document.createElement('div');
            modal.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
            `;
            
            modal.innerHTML = `
                <div style="background: white; padding: 2rem; border-radius: 15px; max-width: 800px; max-height: 80vh; overflow-y: auto; margin: 2rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <h3 style="margin: 0; color: #2d3748;">☁️ Comparación de Servicios en la Nube</h3>
                        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #718096;">×</button>
                    </div>
                    ${comparisonHTML}
                    <div style="margin-top: 1.5rem; text-align: center;">
                        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: #667eea; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 6px; cursor: pointer;">Cerrar</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
        });
    }

    // Librerías - Mostrar detalles
    const showLibrariesBtn = document.getElementById('showLibraries');
    if (showLibrariesBtn) {
        showLibrariesBtn.addEventListener('click', () => {
            const librariesInfo = `
📚 **Análisis Completo de Frameworks**

**React Native:**
• 🎯 **Ventajas:** Comunidad enorme, hot reload, código nativo
• ⚠️ **Desventajas:** Dependencia de bridge, performance en animaciones complejas
• 💰 **Costo:** Gratuito (Facebook)
• 🏢 **Casos de uso:** Facebook, Instagram, Airbnb

**Flutter:**
• 🎯 **Ventajas:** Performance nativo, widget personalizables, hot reload
• ⚠️ **Desventajas:** Curva de aprendizaje, tamaño de app mayor
• 💰 **Costo:** Gratuito (Google)
• 🏢 **Casos de uso:** Google Ads, Alibaba, BMW

**Ionic:**
• 🎯 **Ventajas:** Web standards, amplia biblioteca de componentes
• ⚠️ **Desventajas:** Performance menor que nativo, dependencia de Cordova
• 💰 **Costo:** Freemium
• 🏢 **Casos de uso:** Sworkit, MarketWatch

**Xamarin:**
• 🎯 **Ventajas:** Código C#, integración con Visual Studio
• ⚠️ **Desventajas:** Tamaño de app, curva de aprendizaje
• 💰 **Costo:** Parte de Microsoft ecosystem
• 🏢 **Casos de uso:** UPS, Alaska Airlines

**💡 Recomendación:**
• Startups: React Native o Flutter
• Empresas: Xamarin o React Native
• Equipos web: Ionic
• Máximo performance: Flutter
            `;
            
            alert(librariesInfo);
        });
    }

    // Botones de librerías individuales
    document.querySelectorAll('[data-library]').forEach(button => {
        button.addEventListener('click', function() {
            const library = this.getAttribute('data-library');
            const libraryInfo = {
                'react-native': '⚛️ React Native: Framework de Facebook para apps nativas con JavaScript',
                'flutter': '💙 Flutter: SDK de Google para apps nativas compiladas con Dart',
                'ionic': '🎨 Ionic: Framework para apps híbridas con tecnologías web',
                'xamarin': '🔷 Xamarin: Framework de Microsoft para apps con C#'
            };
            
            if (libraryInfo[library]) {
                alert(libraryInfo[library] + '\n\n💡 Haz clic en "Ver Análisis Completo" para más detalles.');
            }
        });
    });

    // Depuración - Probar consola
    const testConsoleBtn = document.getElementById('testConsole');
    if (testConsoleBtn) {
        testConsoleBtn.addEventListener('click', () => {
            console.log('✅ Mensaje de prueba en la consola - Nivel: INFO');
            console.warn('⚠️ Mensaje de prueba en la consola - Nivel: WARNING');
            console.error('❌ Mensaje de prueba en la consola - Nivel: ERROR');
            console.info('ℹ️ Mensaje de prueba en la consola - Nivel: INFO');
            console.debug('🐛 Mensaje de prueba en la consola - Nivel: DEBUG');
            
            const debugOutput = document.getElementById('debugOutput');
            if (debugOutput) {
                debugOutput.innerHTML = `
                    <div style="background: #fed7d7; padding: 1rem; border-radius: 8px; border: 1px solid #feb2b2;">
                        <strong>📝 Mensajes enviados a la consola:</strong><br>
                        <ul style="margin: 0.5rem 0 0 1rem;">
                            <li>✅ Mensaje normal (info)</li>
                            <li>⚠️ Advertencia (warning)</li>
                            <li>❌ Error (error)</li>
                            <li>ℹ️ Información (info)</li>
                            <li>🐛 Debug (debug)</li>
                        </ul>
                        <div style="margin-top: 0.5rem; font-size: 0.8rem; color: #666;">
                            <strong>💡 Abre la consola del navegador (F12 → Console) para ver los mensajes</strong>
                        </div>
                    </div>
                `;
            }
        });
    }

    // Depuración - Simular error
    const simulateErrorBtn = document.getElementById('simulateError');
    if (simulateErrorBtn) {
        simulateErrorBtn.addEventListener('click', () => {
            try {
                // Simular un error intencional
                throw new Error('Este es un error simulado para pruebas de depuración');
            } catch (error) {
                console.error('❌ Error capturado:', error);
                console.trace('📋 Stack trace del error:');
                
                const debugOutput = document.getElementById('debugOutput');
                if (debugOutput) {
                    debugOutput.innerHTML = `
                        <div style="background: #fed7d7; padding: 1rem; border-radius: 8px; border: 1px solid #feb2b2;">
                            <strong>❌ Error simulado capturado:</strong><br>
                            <div style="background: white; padding: 0.75rem; border-radius: 4px; margin: 0.5rem 0; font-family: monospace; font-size: 0.9rem;">
                                ${error.message}
                            </div>
                            <div style="font-size: 0.8rem; color: #666;">
                                <strong>💡 Revisa la consola (F12) para ver el stack trace completo</strong>
                            </div>
                        </div>
                    `;
                }
            }
        });
    }

    // Seguridad - Ejemplos
    document.querySelectorAll('[data-security]').forEach(button => {
        button.addEventListener('click', function() {
            const securityType = this.getAttribute('data-security');
            const examples = {
                'permissions': `
🔐 **Ejemplo de Gestión de Permisos:**

// Solicitar permisos en Android (Java)
if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) 
    != PackageManager.PERMISSION_GRANTED) {
    ActivityCompat.requestPermissions(this, 
        new String[]{Manifest.permission.CAMERA}, 
        CAMERA_PERMISSION_CODE);
}

// En iOS (Swift)
AVCaptureDevice.requestAccess(for: .video) { granted in
    DispatchQueue.main.async {
        if granted {
            // Permiso concedido
        } else {
            // Permiso denegado
        }
    }
}
                `,
                'config': `
📁 **Ejemplo de Archivo de Configuración (AndroidManifest.xml):**

<manifest>
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    
    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:theme="@style/AppTheme"
        android:networkSecurityConfig="@xml/network_security_config">
        
        <activity android:name=".MainActivity"
                  android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
                `,
                'encryption': `
🔒 **Ejemplo de Cifrado de Datos:**

// Cifrado en Android (Java)
public String encryptData(String data, String key) throws Exception {
    Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
    SecretKeySpec keySpec = new SecretKeySpec(key.getBytes(), "AES");
    cipher.init(Cipher.ENCRYPT_MODE, keySpec);
    
    byte[] encryptedData = cipher.doFinal(data.getBytes());
    return Base64.encodeToString(encryptedData, Base64.DEFAULT);
}

// En iOS (Swift)
func encryptData(data: String, key: String) -> String? {
    let keyData = Data(key.utf8)
    let dataToEncrypt = Data(data.utf8)
    
    let cryptedData = try? dataToEncrypt.aesEncrypt(key: keyData)
    return cryptedData?.base64EncodedString()
}
                `,
                'auth': `
👤 **Ejemplo de Autenticación con Firebase:**

// Inicialización
FirebaseApp.initializeApp(this);

// Autenticación con email/contraseña
mAuth.createUserWithEmailAndPassword(email, password)
    .addOnCompleteListener(this, task -> {
        if (task.isSuccessful()) {
            FirebaseUser user = mAuth.getCurrentUser();
            // Usuario registrado
        } else {
            // Error en registro
        }
    });

// Autenticación con Google
GoogleSignInOptions gso = new GoogleSignInOptions
    .Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
    .requestIdToken(getString(R.string.default_web_client_id))
    .requestEmail()
    .build();
                `
            };
            
            if (examples[securityType]) {
                const securityExample = document.getElementById('securityExample');
                if (securityExample) {
                    securityExample.innerHTML = `
                        <div style="background: #f7fafc; padding: 1rem; border-radius: 8px; border: 1px solid #e2e8f0;">
                            <strong>${securityType.toUpperCase()} - Ejemplo de Código:</strong>
                            <pre style="background: #1a202c; color: #cbd5e0; padding: 1rem; border-radius: 4px; margin-top: 0.5rem; overflow: auto; font-size: 0.8rem; line-height: 1.4;">${examples[securityType]}</pre>
                        </div>
                    `;
                }
            }
        });
    }

    // Refactorización - Más ejemplos
    const showRefactoringBtn = document.getElementById('showRefactoring');
    if (showRefactoringBtn) {
        showRefactoringBtn.addEventListener('click', () => {
            const refactoringExamples = `
🔄 **Más Ejemplos de Refactorización**

**1. Extracción de Método:**
// Antes:
function processOrder(order) {
    // 50 líneas de código
    calculateTax(order);
    applyDiscount(order);
    updateInventory(order);
    sendConfirmation(order);
}

// Después:
function processOrder(order) {
    calculateOrderTotals(order);
    updateSystemRecords(order);
    notifyCustomer(order);
}

**2. Renombrado de Variables:**
// Antes:
let x = getUserData();
let y = process(x);
let z = saveToDB(y);

// Después:
let userData = getUserData();
let processedData = processUserData(userData);
let result = saveUserData(processedData);

**3. Eliminación de Código Duplicado:**
// Antes:
function calculateAreaCircle(radius) {
    return 3.14159 * radius * radius;
}

function calculateAreaSphere(radius) {
    return 4 * 3.14159 * radius * radius;
}

// Después:
const PI = 3.14159;

function calculateAreaCircle(radius) {
    return PI * radius * radius;
}

function calculateAreaSphere(radius) {
    return 4 * calculateAreaCircle(radius);
}

**💡 Beneficios de la Refactorización:**
• ✅ Código más legible
• ✅ Menos bugs
• ✅ Más fácil de mantener
• ✅ Mejor performance
• ✅ Más reutilizable
            `;
            
            alert(refactoringExamples);
        });
    }
});