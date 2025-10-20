class EyeMonitor {
    constructor() {
        this.model = null;
        this.video = null;
        this.isDetecting = false;
        this.eyesClosedTime = 0;
        this.alarmThreshold = 1000; // 1 segundo en milisegundos
        this.alarmActive = false;
        this.lastPrediction = null;
        this.animationId = null;
        this.elements = null;

        // Esperar a que el DOM esté listo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeElements());
        } else {
            this.initializeElements();
        }
    }

    initializeElements() {
        // Elementos DOM
        this.elements = {
            video: document.getElementById('video'),
            statusCard: document.getElementById('statusCard'),
            statusIndicator: document.getElementById('statusIndicator'),
            statusText: document.getElementById('statusText'),
            statusSubtext: document.getElementById('statusSubtext'),
            probabilityFill: document.getElementById('probabilityFill'),
            probabilityText: document.getElementById('probabilityText'),
            timer: document.getElementById('timer'),
            detectionBox: document.getElementById('detectionBox'),
            startBtn: document.getElementById('startBtn'),
            stopBtn: document.getElementById('stopBtn'),
            resetBtn: document.getElementById('resetBtn'),
            helpBtn: document.getElementById('helpBtn'),
            helpSection: document.getElementById('helpSection'),
            closeHelpBtn: document.getElementById('closeHelpBtn'),
            alarmSound: document.getElementById('alarmSound')
        };

        // Verificar que todos los elementos críticos estén disponibles
        this.validateElements();
        this.init();
    }

    validateElements() {
        const criticalElements = ['video', 'startBtn', 'stopBtn', 'resetBtn'];
        const missingElements = criticalElements.filter(id => !this.elements[id]);
        
        if (missingElements.length > 0) {
            console.error('Elementos DOM faltantes:', missingElements);
            throw new Error(`Elementos DOM faltantes: ${missingElements.join(', ')}`);
        }
    }

    async init() {
        this.setupEventListeners();
        this.checkBrowserCompatibility();
        
        // Esperar a que las librerías se carguen
        await this.waitForLibraries();
        
        const modelLoaded = await this.loadModel();
        if (modelLoaded) {
            this.updateStatus('Modelo cargado', 'Listo para iniciar detección', 'ready');
        }
    }

    async waitForLibraries() {
        return new Promise((resolve) => {
            const checkLibraries = () => {
                if (window.tf && window.tmImage) {
                    resolve();
                } else {
                    setTimeout(checkLibraries, 100);
                }
            };
            checkLibraries();
        });
    }

    checkBrowserCompatibility() {
        // Verificar características del navegador
        const issues = [];
        
        if (!navigator.mediaDevices) {
            issues.push('getUserMedia no soportado');
        }
        
        if (!navigator.mediaDevices?.getUserMedia) {
            issues.push('API de cámara no disponible');
        }
        
        if (!window.tf) {
            issues.push('TensorFlow.js no cargado');
        }
        
        if (!window.tmImage) {
            issues.push('Teachable Machine no cargado');
        }
        
        // Verificar HTTPS solo si no estamos en localhost
        const isLocalhost = location.hostname === 'localhost' || 
                           location.hostname === '127.0.0.1' || 
                           location.hostname === '::1' ||
                           location.hostname.startsWith('192.168.') ||
                           location.hostname.startsWith('10.') ||
                           location.hostname.startsWith('172.');
        
        if (location.protocol !== 'https:' && !isLocalhost) {
            issues.push('Se requiere HTTPS para acceso a cámara');
        }
        
        if (issues.length > 0) {
            console.warn('Problemas de compatibilidad detectados:', issues);
            
            // Mostrar mensaje más específico para HTTPS
            if (issues.includes('Se requiere HTTPS para acceso a cámara')) {
                this.updateStatus('HTTPS Requerido', 'Esta aplicación debe ejecutarse en HTTPS o localhost para acceder a la cámara', 'warning');
            } else {
                this.updateStatus('Advertencia', `Problemas detectados: ${issues.join(', ')}`, 'warning');
            }
        }
    }

    setupEventListeners() {
        this.elements.startBtn.addEventListener('click', () => this.startDetection());
        this.elements.stopBtn.addEventListener('click', () => this.stopDetection());
        this.elements.resetBtn.addEventListener('click', () => this.reset());
        this.elements.helpBtn.addEventListener('click', () => this.toggleHelp());
        this.elements.closeHelpBtn.addEventListener('click', () => this.toggleHelp());
    }

    toggleHelp() {
        const isVisible = this.elements.helpSection.style.display !== 'none';
        this.elements.helpSection.style.display = isVisible ? 'none' : 'block';
        this.elements.helpBtn.textContent = isVisible ? 'Ayuda' : 'Ocultar Ayuda';
    }

    async loadModel() {
        try {
            // Verificar que las librerías estén cargadas
            if (!window.tf) {
                throw new Error('TensorFlow.js no está cargado');
            }
            
            if (!window.tmImage) {
                throw new Error('Teachable Machine no está cargado');
            }

            this.updateStatus('Cargando modelo...', 'Conectando con Teachable Machine', 'loading');
            
            // URL del modelo de Teachable Machine
            const modelURL = 'https://teachablemachine.withgoogle.com/models/kSrNpki1c/';
            
            // Cargar el modelo con manejo de errores mejorado
            this.model = await tmImage.load(modelURL + 'model.json', modelURL + 'metadata.json');
            
            console.log('Modelo cargado exitosamente');
            return true;
        } catch (error) {
            console.error('Error cargando el modelo:', error);
            
            let errorMessage = 'Error desconocido al cargar el modelo';
            if (error.message.includes('TensorFlow')) {
                errorMessage = 'TensorFlow.js no está disponible. Recarga la página.';
            } else if (error.message.includes('Teachable Machine')) {
                errorMessage = 'Teachable Machine no está disponible. Verifica tu conexión.';
            } else if (error.message.includes('fetch')) {
                errorMessage = 'Error de red al cargar el modelo. Verifica tu conexión a internet.';
            } else if (error.message.includes('CORS')) {
                errorMessage = 'Error de CORS. El modelo no se puede cargar desde este dominio.';
            }
            
            this.updateStatus('Error de Modelo', errorMessage, 'error');
            return false;
        }
    }

    async startDetection() {
        try {
            // Verificar que el modelo esté cargado
            if (!this.model) {
                throw new Error('El modelo no está cargado. Recarga la página e inténtalo de nuevo.');
            }

            // Verificar si el navegador soporta getUserMedia
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Tu navegador no soporta acceso a la cámara');
            }

            this.updateStatus('Solicitando cámara...', 'Esperando permisos de usuario', 'loading');

            // Intentar diferentes configuraciones de cámara
            const constraints = [
                // Configuración ideal
                {
                    video: {
                        width: { ideal: 640, max: 1280 },
                        height: { ideal: 480, max: 720 },
                        facingMode: { ideal: 'user' },
                        frameRate: { ideal: 30, max: 60 }
                    },
                    audio: false
                },
                // Configuración más permisiva
                {
                    video: {
                        width: { ideal: 640 },
                        height: { ideal: 480 },
                        facingMode: 'user'
                    },
                    audio: false
                },
                // Configuración mínima
                {
                    video: true,
                    audio: false
                }
            ];

            let stream = null;
            let lastError = null;

            for (let i = 0; i < constraints.length; i++) {
                try {
                    this.updateStatus('Probando cámara...', `Configuración ${i + 1}/${constraints.length}`, 'loading');
                    stream = await navigator.mediaDevices.getUserMedia(constraints[i]);
                    break;
                } catch (error) {
                    lastError = error;
                    console.warn(`Configuración ${i + 1} falló:`, error.message);
                }
            }

            if (!stream) {
                throw lastError || new Error('No se pudo acceder a la cámara con ninguna configuración');
            }

            // Configurar el video
            if (!this.elements.video) {
                throw new Error('Elemento de video no encontrado');
            }
            
            this.elements.video.srcObject = stream;
            this.elements.video.muted = true;
            this.elements.video.playsInline = true;
            
            // Esperar a que el video esté listo
            await new Promise((resolve, reject) => {
                this.elements.video.onloadedmetadata = () => {
                    this.elements.video.play()
                        .then(resolve)
                        .catch(reject);
                };
                this.elements.video.onerror = reject;
                
                // Timeout de seguridad
                setTimeout(() => {
                    if (this.elements.video.readyState < 2) {
                        reject(new Error('Timeout al cargar el video'));
                    }
                }, 10000);
            });

            this.isDetecting = true;
            this.elements.startBtn.disabled = true;
            this.elements.stopBtn.disabled = false;

            this.updateStatus('Detectando...', 'Analizando estado de los ojos', 'detecting');
            this.startPredictionLoop();

        } catch (error) {
            console.error('Error accediendo a la cámara:', error);
            
            let errorMessage = 'Error desconocido';
            if (error.name === 'NotAllowedError') {
                errorMessage = 'Permisos de cámara denegados. Por favor, permite el acceso a la cámara y recarga la página.';
            } else if (error.name === 'NotFoundError') {
                errorMessage = 'No se encontró ninguna cámara. Conecta una cámara y recarga la página.';
            } else if (error.name === 'NotReadableError') {
                errorMessage = 'La cámara está siendo usada por otra aplicación. Cierra otras aplicaciones que usen la cámara.';
            } else if (error.name === 'OverconstrainedError') {
                errorMessage = 'Configuración de cámara no soportada. Intenta con una cámara diferente.';
            } else if (error.message.includes('navegador')) {
                errorMessage = error.message;
            }
            
            this.updateStatus('Error de Cámara', errorMessage, 'error');
            this.elements.startBtn.disabled = false;
        }
    }

    async startPredictionLoop() {
        if (!this.isDetecting) return;

        try {
            const prediction = await this.model.predict(this.elements.video);
            this.processPrediction(prediction);
        } catch (error) {
            console.error('Error en predicción:', error);
        }

        this.animationId = requestAnimationFrame(() => this.startPredictionLoop());
    }

    processPrediction(prediction) {
        // Encontrar la predicción con mayor probabilidad
        const maxPrediction = prediction.reduce((max, current) => 
            current.probability > max.probability ? current : max
        );

        this.lastPrediction = maxPrediction;
        this.updateProbabilityDisplay(maxPrediction.probability);
        this.updateDetectionBox();

        // Determinar si los ojos están cerrados
        const isEyesClosed = maxPrediction.className.toLowerCase().includes('cerrado') || 
                           maxPrediction.className.toLowerCase().includes('closed');

        if (isEyesClosed) {
            this.handleEyesClosed();
        } else {
            this.handleEyesOpen();
        }
    }

    handleEyesClosed() {
        this.eyesClosedTime += 16; // Aproximadamente 60fps
        
        this.updateStatus('¡Ojos cerrados!', 'Mantén los ojos abiertos', 'closed');
        this.updateTimer(this.eyesClosedTime);

        // Activar alarma si se supera el umbral
        if (this.eyesClosedTime >= this.alarmThreshold && !this.alarmActive) {
            this.activateAlarm();
        }
    }

    handleEyesOpen() {
        this.eyesClosedTime = 0;
        this.updateStatus('Ojos abiertos', 'Todo normal', 'open');
        this.updateTimer(0);
        
        if (this.alarmActive) {
            this.deactivateAlarm();
        }
    }

    activateAlarm() {
        this.alarmActive = true;
        this.elements.statusCard.classList.add('alert');
        this.elements.alarmSound.play().catch(e => console.log('No se pudo reproducir el sonido:', e));
        
        // Repetir alarma cada 2 segundos
        this.alarmInterval = setInterval(() => {
            if (this.alarmActive) {
                this.elements.alarmSound.play().catch(e => console.log('No se pudo reproducir el sonido:', e));
            }
        }, 2000);
    }

    deactivateAlarm() {
        this.alarmActive = false;
        this.elements.statusCard.classList.remove('alert');
        this.elements.alarmSound.pause();
        this.elements.alarmSound.currentTime = 0;
        
        if (this.alarmInterval) {
            clearInterval(this.alarmInterval);
        }
    }

    updateStatus(text, subtext, state) {
        this.elements.statusText.textContent = text;
        this.elements.statusSubtext.textContent = subtext;
        
        // Actualizar clases CSS
        this.elements.statusCard.className = `status-card ${state}`;
        this.elements.statusIndicator.className = `status-indicator ${state}`;
        
        // Actualizar indicador visual
        if (state === 'open') {
            this.elements.statusIndicator.textContent = '👁️';
        } else if (state === 'closed') {
            this.elements.statusIndicator.textContent = '😴';
        } else if (state === 'loading') {
            this.elements.statusIndicator.innerHTML = '<div class="loading"></div>';
        } else if (state === 'error') {
            this.elements.statusIndicator.textContent = '⚠️';
        } else {
            this.elements.statusIndicator.textContent = '⏳';
        }
    }

    updateProbabilityDisplay(probability) {
        const percentage = Math.round(probability * 100);
        this.elements.probabilityFill.style.width = `${percentage}%`;
        this.elements.probabilityText.textContent = `${percentage}%`;
    }

    updateTimer(timeMs) {
        const seconds = Math.floor(timeMs / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        
        const timeString = `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
        this.elements.timer.textContent = timeString;
    }

    updateDetectionBox() {
        if (this.lastPrediction && this.lastPrediction.probability > 0.5) {
            this.elements.detectionBox.classList.add('active');
        } else {
            this.elements.detectionBox.classList.remove('active');
        }
    }

    stopDetection() {
        this.isDetecting = false;
        
        if (this.elements.video && this.elements.video.srcObject) {
            const tracks = this.elements.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.elements.video.srcObject = null;
        }

        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }

        this.deactivateAlarm();
        this.elements.startBtn.disabled = false;
        this.elements.stopBtn.disabled = true;
        
        this.updateStatus('Detenido', 'Presiona iniciar para continuar', 'stopped');
    }

    reset() {
        this.stopDetection();
        this.eyesClosedTime = 0;
        this.alarmActive = false;
        this.lastPrediction = null;
        
        this.updateStatus('Reiniciado', 'Listo para nueva detección', 'ready');
        this.updateTimer(0);
        this.elements.probabilityFill.style.width = '0%';
        this.elements.probabilityText.textContent = '0%';
        this.elements.detectionBox.classList.remove('active');
    }
}

// Inicializar la aplicación
let eyeMonitor;

// Solo crear una instancia si no existe
if (!eyeMonitor) {
    try {
        eyeMonitor = new EyeMonitor();
    } catch (error) {
        console.error('Error inicializando la aplicación:', error);
        // Mostrar mensaje de error en la página si es posible
        document.addEventListener('DOMContentLoaded', () => {
            const statusCard = document.getElementById('statusCard');
            if (statusCard) {
                statusCard.innerHTML = `
                    <div class="status-indicator error">⚠️</div>
                    <div class="status-text">
                        <h2>Error de Inicialización</h2>
                        <p>No se pudo cargar la aplicación. Recarga la página.</p>
                    </div>
                `;
            }
        });
    }
}

// Manejar errores globales
window.addEventListener('error', (event) => {
    console.error('Error global:', event.error);
});

// Manejar errores de promesas no capturadas
window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesa rechazada:', event.reason);
});
