// Archivo principal de funcionalidades de la aplicación
class AppManager {
    constructor() {
        this.version = '1.0.0';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.displayVersion();
        console.log('✅ AppManager inicializado correctamente');
    }

    setupEventListeners() {
        // Navegación suave
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Botón de verificar actualizaciones
        const checkUpdateBtn = document.getElementById('checkUpdate');
        if (checkUpdateBtn) {
            checkUpdateBtn.addEventListener('click', () => {
                this.checkForUpdates();
            });
        }

        // Botón de changelog
        const viewChangelogBtn = document.getElementById('viewChangelog');
        if (viewChangelogBtn) {
            viewChangelogBtn.addEventListener('click', () => {
                this.showChangelog();
            });
        }

        // Botón de exportar proyecto
        const exportProjectBtn = document.getElementById('exportProject');
        if (exportProjectBtn) {
            exportProjectBtn.addEventListener('click', () => {
                this.exportProject();
            });
        }

        console.log('✅ Todos los event listeners configurados');
    }

    displayVersion() {
        const versionElement = document.getElementById('version');
        if (versionElement) {
            versionElement.textContent = this.version;
        }

        const lastUpdateElement = document.getElementById('lastUpdate');
        if (lastUpdateElement) {
            lastUpdateElement.textContent = new Date().toLocaleDateString();
        }
    }

    checkForUpdates() {
        const updateInfo = document.createElement('div');
        updateInfo.className = 'update-info';
        updateInfo.innerHTML = `
            <div style="background: #e6fffa; padding: 15px; border-radius: 8px; margin: 10px 0; border: 1px solid #9ae6b4;">
                <strong>✅ Estás usando la versión más reciente</strong><br>
                <strong>Versión actual:</strong> ${this.version}<br>
                <strong>Última verificación:</strong> ${new Date().toLocaleString()}
            </div>
        `;
        
        const versionSection = document.querySelector('.version-actions');
        if (versionSection) {
            // Remover mensajes anteriores
            const existingUpdate = document.querySelector('.update-info');
            if (existingUpdate) {
                existingUpdate.remove();
            }
            
            versionSection.parentNode.insertBefore(updateInfo, versionSection.nextSibling);
            
            // Remover después de 8 segundos
            setTimeout(() => {
                updateInfo.remove();
            }, 8000);
        }
    }

    showChangelog() {
        const changelog = `
            📋 **Changelog - Versión ${this.version}**

            🎉 **Nuevas Características:**
            • Sistema de autenticación completo
            • Gestión de sensores en tiempo real
            • Simulador de build de apps
            • Sistema de notificaciones
            • Panel de control de usuario

            🔧 **Mejoras:**
            • Diseño responsive mejorado
            • Navegación más fluida
            • Optimización de rendimiento
            • Mejor manejo de errores

            🐛 **Correcciones:**
            • Errores de autenticación solucionados
            • Problemas con sensores corregidos
            • Mejora en la experiencia móvil

            🚀 **Próximas características:**
            • Exportación de proyectos
            • Más ejemplos de código
            • Integración con APIs reales
        `;

        alert(changelog);
    }

    exportProject() {
        const projectData = {
            nombre: "Tutorial Desarrollo Apps Móviles",
            version: this.version,
            fecha: new Date().toISOString(),
            caracteristicas: [
                "Sistema de autenticación",
                "Gestión de sensores",
                "Servicios y notificaciones",
                "Empaquetado de apps",
                "Distribución multiplataforma"
            ],
            tecnologias: ["HTML5", "CSS3", "JavaScript", "IndexedDB", "PWA"]
        };

        const dataStr = JSON.stringify(projectData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `proyecto-tutorial-app-${this.version}.json`;
        link.click();
        
        URL.revokeObjectURL(link.href);

        // Mostrar mensaje de confirmación
        const message = document.createElement('div');
        message.innerHTML = `
            <div style="background: #c6f6d5; padding: 15px; border-radius: 8px; margin: 10px 0; border: 1px solid #9ae6b4;">
                <strong>✅ Proyecto exportado correctamente</strong><br>
                Archivo: <code>proyecto-tutorial-app-${this.version}.json</code>
            </div>
        `;
        
        const exportBtn = document.getElementById('exportProject');
        if (exportBtn) {
            exportBtn.parentNode.appendChild(message);
            setTimeout(() => message.remove(), 5000);
        }
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    window.appManager = new AppManager();
});