// Gestión de empaguetado y distribución
class PackagingManager {
    constructor() {
        this.currentBuild = null;
        this.buildLog = [];
        this.buildInterval = null;
    }

    // Simulador de build
    async simulateBuild(platform, buildType) {
        const buildId = 'build-' + Date.now();
        this.currentBuild = {
            id: buildId,
            platform: platform,
            type: buildType,
            status: 'running',
            progress: 0,
            startTime: new Date()
        };

        this.buildLog = [];
        this.addToLog(`🚀 INICIANDO BUILD - Plataforma: ${platform.toUpperCase()}, Tipo: ${buildType.toUpperCase()}`);
        this.addToLog(`⏰ Hora de inicio: ${this.currentBuild.startTime.toLocaleString()}`);

        // Simular proceso de build
        const steps = this.getBuildSteps(platform, buildType);
        
        for (let i = 0; i < steps.length; i++) {
            if (this.currentBuild.status === 'cancelled') {
                this.addToLog('❌ BUILD CANCELADO POR EL USUARIO');
                return;
            }

            const step = steps[i];
            this.currentBuild.progress = ((i + 1) / steps.length) * 100;
            
            // Simular tiempo variable por paso
            const stepDuration = 800 + Math.random() * 1200;
            this.addToLog(`🔧 ${step.message}...`);
            
            await this.delay(stepDuration);
            
            this.addToLog(`✅ ${step.message} - COMPLETADO`);
            this.updateBuildProgress();
        }

        this.currentBuild.status = 'completed';
        this.currentBuild.endTime = new Date();
        const duration = this.currentBuild.endTime - this.currentBuild.startTime;
        
        this.addToLog(`🎉 ¡BUILD COMPLETADO EXITOSAMENTE!`);
        this.addToLog(`⏱️ Duración total: ${(duration / 1000).toFixed(2)} segundos`);
        this.addToLog(`📦 Build generado: ${this.getBuildOutput(platform)}`);
        this.updateBuildProgress();

        // Mostrar notificación si está permitido
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('✅ Build Completado', {
                body: `Build ${platform.toUpperCase()} ${buildType} finalizado exitosamente`,
                icon: '/icons/icon-192.png'
            });
        }
    }

    getBuildSteps(platform, buildType) {
        const baseSteps = [
            { message: 'Inicializando proyecto' },
            { message: 'Verificando dependencias' },
            { message: 'Compilando código fuente' },
            { message: 'Optimizando recursos' },
            { message: 'Generando paquete' },
            { message: 'Firmando aplicación' },
            { message: 'Verificando metadatos' },
            { message: 'Realizando pruebas automáticas' }
        ];

        const platformSteps = {
            'android': [
                { message: 'Generando APK/AAB' },
                { message: 'Optimizando para Android' },
                { message: 'Verificando permisos' }
            ],
            'ios': [
                { message: 'Generando IPA' },
                { message: 'Firmando con certificados' },
                { message: 'Verificando App Store guidelines' }
            ],
            'pwa': [
                { message: 'Generando Service Worker' },
                { message: 'Optimizando para offline' },
                { message: 'Verificando manifest' }
            ],
            'react-native': [
                { message: 'Compilando JavaScript bundle' },
                { message: 'Generando assets nativos' },
                { message: 'Optimizando performance' }
            ],
            'flutter': [
                { message: 'Compilando código Dart' },
                { message: 'Generando assets' },
                { message: 'Optimizando widget tree' }
            ]
        };

        return [...baseSteps, ...(platformSteps[platform] || [])];
    }

    getBuildOutput(platform) {
        const outputs = {
            'android': 'app-release.apk',
            'ios': 'App.ipa',
            'pwa': 'dist/',
            'react-native': 'android/app/build/outputs/apk/release/app-release.apk',
            'flutter': 'build/app/outputs/flutter-apk/app-release.apk'
        };
        return outputs[platform] || 'build-output';
    }

    cancelBuild() {
        if (this.currentBuild) {
            this.currentBuild.status = 'cancelled';
            this.addToLog('⏹️ BUILD CANCELADO POR EL USUARIO');
            this.updateBuildProgress();
            
            if (this.buildInterval) {
                clearInterval(this.buildInterval);
                this.buildInterval = null;
            }
        }
    }

    addToLog(message) {
        const timestamp = new Date().toLocaleTimeString();
        this.buildLog.push(`[${timestamp}] ${message}`);
        this.updateBuildLog();
    }

    updateBuildProgress() {
        const progressFill = document.getElementById('progressFill');
        const buildStatus = document.getElementById('buildStatus');
        
        if (progressFill && buildStatus && this.currentBuild) {
            progressFill.style.width = `${this.currentBuild.progress}%`;
            
            if (this.currentBuild.status === 'completed') {
                buildStatus.innerHTML = '<span class="build-status-success">✅ BUILD COMPLETADO</span>';
            } else if (this.currentBuild.status === 'cancelled') {
                buildStatus.innerHTML = '<span class="build-status-warning">⏹️ BUILD CANCELADO</span>';
            } else {
                buildStatus.innerHTML = `🔄 Progreso: ${Math.round(this.currentBuild.progress)}%`;
            }
        }
    }

    updateBuildLog() {
        const buildLogElement = document.getElementById('buildLog');
        if (buildLogElement) {
            buildLogElement.innerHTML = this.buildLog.join('<br>');
            buildLogElement.scrollTop = buildLogElement.scrollHeight;
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Información de herramientas de empaguetado
    getToolInfo(tool) {
        const tools = {
            'android-studio': {
                name: 'Android Studio',
                command: './gradlew assembleDebug',
                description: 'Build debug APK con Gradle',
                requirements: ['Java JDK', 'Android SDK', 'Gradle']
            },
            'xcode': {
                name: 'Xcode',
                command: 'xcodebuild -workspace MyApp.xcworkspace -scheme MyApp -configuration Release',
                description: 'Build IPA para iOS',
                requirements: ['macOS', 'Xcode', 'Apple Developer Account']
            },
            'capacitor': {
                name: 'Capacitor',
                command: 'npx cap sync && npx cap build android',
                description: 'Build multiplataforma con Capacitor',
                requirements: ['Node.js', 'npm', 'Android Studio/Xcode']
            },
            'cordova': {
                name: 'Cordova',
                command: 'cordova build android --release',
                description: 'Build híbrido con Cordova',
                requirements: ['Node.js', 'Cordova CLI', 'Platform SDKs']
            },
            'expo': {
                name: 'Expo',
                command: 'expo build:android',
                description: 'Build para React Native con Expo',
                requirements: ['Node.js', 'Expo CLI', 'Expo account']
            },
            'flutter': {
                name: 'Flutter CLI',
                command: 'flutter build apk --release',
                description: 'Build nativo con Flutter',
                requirements: ['Flutter SDK', 'Android Studio/Xcode']
            }
        };
        
        return tools[tool] || { name: 'Herramienta no encontrada', command: '', description: '' };
    }

    // Información de paquetes
    getPackageInfo(packageType) {
        const packages = {
            'apk': {
                name: 'APK (Android Package)',
                extension: '.apk',
                description: 'Formato de paquete estándar para Android',
                requirements: ['Android SDK', 'Firma digital', 'AndroidManifest.xml'],
                size: '15-100 MB',
                distribution: 'Google Play, sideloading'
            },
            'ipa': {
                name: 'IPA (iOS App Store Package)',
                extension: '.ipa',
                description: 'Formato de paquete para distribución en iOS',
                requirements: ['Apple Developer Account', 'Xcode', 'Provisioning profile'],
                size: '20-200 MB',
                distribution: 'App Store, TestFlight'
            },
            'pwa': {
                name: 'PWA (Progressive Web App)',
                extension: 'N/A',
                description: 'Aplicación web progresiva que funciona como app nativa',
                requirements: ['Manifest.json', 'Service Worker', 'HTTPS'],
                size: '1-10 MB',
                distribution: 'Web, Google Play, Microsoft Store'
            },
            'aab': {
                name: 'AAB (Android App Bundle)',
                extension: '.aab',
                description: 'Nuevo formato de Google Play para optimización',
                requirements: ['Android Studio 3.2+', 'Play Console'],
                size: '10-80 MB',
                distribution: 'Google Play exclusivamente'
            }
        };
        
        return packages[packageType] || {};
    }

    // Simulación de distribución
    simulateDistribution(distType, testerCount) {
        const scenarios = {
            'internal': {
                name: 'Pruebas Internas',
                time: '1-2 horas',
                requirements: ['Lista de emails de testers', 'Build firmado', 'Configuración interna'],
                steps: ['Subir build a plataforma', 'Configurar lista de testers', 'Enviar invitaciones', 'Monitorear feedback'],
                maxTesters: 100,
                platforms: ['TestFlight (iOS)', 'Play Console (Android)']
            },
            'closed': {
                name: 'Pruebas Cerradas',
                time: '24-48 horas',
                requirements: ['Grupo limitado de testers', 'Aprobación de testers requerida', 'Build estable'],
                steps: ['Crear grupo cerrado', 'Subir build', 'Esperar revisión store', 'Distribuir a grupo'],
                maxTesters: 2000,
                platforms: ['TestFlight', 'Play Console beta']
            },
            'open': {
                name: 'Pruebas Abiertas',
                time: '2-7 días',
                requirements: ['Aprobación de store', 'Políticas cumplidas', 'App estable'],
                steps: ['Revisión completa por store', 'Aprobación oficial', 'Publicación abierta', 'Monitoreo público'],
                maxTesters: 'Ilimitado',
                platforms: ['App Store', 'Google Play']
            }
        };
        
        return scenarios[distType] || {};
    }

    // Configuración de pruebas
    getTestConfig(testType) {
        const configs = {
            'internal': {
                name: 'Pruebas Internas',
                maxTesters: 100,
                duration: '90 días',
                features: ['Informes de crash automáticos', 'Feedback interno', 'Actualizaciones rápidas', 'Acceso inmediato'],
                platforms: ['TestFlight', 'Play Console internal testing'],
                requirements: 'Solo para equipo de desarrollo y testers designados'
            },
            'closed': {
               