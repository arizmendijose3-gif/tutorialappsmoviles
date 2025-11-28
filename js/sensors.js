// Gestión de sensores
class SensorManager {
    constructor() {
        this.sensors = {};
        this.isTesting = false;
    }

    async testAccelerometer() {
        if (!('Accelerometer' in window)) {
            throw new Error('Acelerómetro no soportado en este navegador');
        }

        try {
            const sensor = new Accelerometer({ frequency: 60 });
            
            sensor.addEventListener('reading', () => {
                const data = {
                    x: sensor.x?.toFixed(4) || 'N/A',
                    y: sensor.y?.toFixed(4) || 'N/A',
                    z: sensor.z?.toFixed(4) || 'N/A'
                };
                this.displaySensorData(data);
            });

            sensor.addEventListener('error', (event) => {
                console.error('Error del sensor:', event.error);
                this.displaySensorData({ error: 'No se pudo acceder al sensor. Asegúrate de usar HTTPS.' });
            });

            sensor.start();
            this.sensors.accelerometer = sensor;
            
        } catch (error) {
            console.error('Error:', error);
            this.displaySensorData({ error: error.message });
        }
    }

    displaySensorData(data) {
        const output = document.getElementById('sensorData');
        if (!output) return;

        if (data.error) {
            output.innerHTML = `
                <div style="color: #e53e3e; background: #fed7d7; padding: 1rem; border-radius: 8px;">
                    <strong>❌ Error:</strong> ${data.error}
                </div>
            `;
        } else {
            output.innerHTML = `
                <div style="background: #e6fffa; padding: 1rem; border-radius: 8px; border: 1px solid #9ae6b4;">
                    <strong>📊 Datos del Acelerómetro:</strong><br>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0.5rem; margin-top: 0.5rem;">
                        <div style="text-align: center;">
                            <strong>X</strong><br>
                            <span style="font-family: monospace; font-size: 1.2rem;">${data.x}</span>
                        </div>
                        <div style="text-align: center;">
                            <strong>Y</strong><br>
                            <span style="font-family: monospace; font-size: 1.2rem;">${data.y}</span>
                        </div>
                        <div style="text-align: center;">
                            <strong>Z</strong><br>
                            <span style="font-family: monospace; font-size: 1.2rem;">${data.z}</span>
                        </div>
                    </div>
                    <div style="margin-top: 0.5rem; font-size: 0.8rem; color: #666;">
                        Mueve el dispositivo para ver cambios
                    </div>
                </div>
            `;
        }
    }

    stopAllSensors() {
        Object.values(this.sensors).forEach(sensor => {
            if (sensor && typeof sensor.stop === 'function') {
                sensor.stop();
            }
        });
        this.sensors = {};
    }
}

// Configuración de event listeners para sensores
document.addEventListener('DOMContentLoaded', function() {
    const sensorManager = new SensorManager();
    window.sensorManager = sensorManager;

    // Botón de prueba de sensor
    const testSensorBtn = document.getElementById('testSensor');
    if (testSensorBtn) {
        testSensorBtn.addEventListener('click', async () => {
            try {
                testSensorBtn.disabled = true;
                testSensorBtn.textContent = '⏳ Probando sensor...';
                
                await sensorManager.testAccelerometer();
                
                setTimeout(() => {
                    testSensorBtn.disabled = false;
                    testSensorBtn.textContent = 'Probar Sensor de Movimiento';
                }, 2000);
            } catch (error) {
                console.error('Error:', error);
                testSensorBtn.disabled = false;
                testSensorBtn.textContent = 'Probar Sensor de Movimiento';
            }
        });
    }

    // Botón de geolocalización
    const testGeoBtn = document.getElementById('testGeo');
    if (testGeoBtn) {
        testGeoBtn.addEventListener('click', () => {
            if (!navigator.geolocation) {
                alert('La geolocalización no es soportada en este navegador');
                return;
            }

            const sensorOutput = document.getElementById('sensorData');
            if (sensorOutput) {
                sensorOutput.innerHTML = '<div style="color: #4299e1; background: #bee3f8; padding: 1rem; border-radius: 8px;">📍 Obteniendo ubicación...</div>';
            }

            testGeoBtn.disabled = true;
            testGeoBtn.textContent = '⏳ Obteniendo ubicación...';

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude, accuracy } = position.coords;
                    if (sensorOutput) {
                        sensorOutput.innerHTML = `
                            <div style="background: #e6fffa; padding: 1rem; border-radius: 8px; border: 1px solid #9ae6b4;">
                                <strong>📍 Datos de Geolocalización:</strong><br>
                                <div style="margin-top: 0.5rem;">
                                    <strong>Latitud:</strong> ${latitude.toFixed(6)}<br>
                                    <strong>Longitud:</strong> ${longitude.toFixed(6)}<br>
                                    <strong>Precisión:</strong> ${accuracy} metros
                                </div>
                                <div style="margin-top: 0.5rem; font-size: 0.8rem; color: #666;">
                                    <a href="https://maps.google.com/?q=${latitude},${longitude}" target="_blank" style="color: #4299e1;">
                                        📍 Ver en Google Maps
                                    </a>
                                </div>
                            </div>
                        `;
                    }
                    
                    testGeoBtn.disabled = false;
                    testGeoBtn.textContent = 'Probar Geolocalización';
                },
                (error) => {
                    let errorMessage = 'Error desconocido';
                    switch(error.code) {
                        case error.PERMISSION_DENIED:
                            errorMessage = 'Permiso de geolocalización denegado';
                            break;
                        case error.POSITION_UNAVAILABLE:
                            errorMessage = 'Información de ubicación no disponible';
                            break;
                        case error.TIMEOUT:
                            errorMessage = 'Tiempo de espera agotado';
                            break;
                    }
                    
                    if (sensorOutput) {
                        sensorOutput.innerHTML = `
                            <div style="color: #e53e3e; background: #fed7d7; padding: 1rem; border-radius: 8px;">
                                <strong>❌ Error de geolocalización:</strong> ${errorMessage}
                            </div>
                        `;
                    }
                    
                    testGeoBtn.disabled = false;
                    testGeoBtn.textContent = 'Probar Geolocalización';
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 60000
                }
            );
        });
    }

    // Botón para detener sensores
    const stopSensorsBtn = document.getElementById('stopSensors');
    if (stopSensorsBtn) {
        stopSensorsBtn.addEventListener('click', () => {
            sensorManager.stopAllSensors();
            const sensorOutput = document.getElementById('sensorData');
            if (sensorOutput) {
                sensorOutput.innerHTML = `
                    <div style="color: #dd6b20; background: #feebc8; padding: 1rem; border-radius: 8px;">
                        ✅ Sensores detenidos correctamente
                    </div>
                `;
            }
        });
    }
});