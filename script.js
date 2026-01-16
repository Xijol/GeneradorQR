// Variables globales
let qrcode = null;
let currentQRData = '';

// Elementos del DOM
const elements = {
    qrText: document.getElementById('qrText'),
    qrSize: document.getElementById('qrSize'),
    qrColor: document.getElementById('qrColor'),
    qrBgColor: document.getElementById('qrBgColor'),
    qrLevel: document.getElementById('qrLevel'),
    generateBtn: document.getElementById('generateBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    resetBtn: document.getElementById('resetBtn'),
    qrcodeContainer: document.getElementById('qrcode')
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    loadSavedSettings();
    
    // Generar QR con texto de ejemplo al cargar
    elements.qrText.value = 'https://github.com/tu-usuario/qr-generator';
    generateQRCode();
});

// Event Listeners
function initializeEventListeners() {
    elements.generateBtn.addEventListener('click', generateQRCode);
    elements.downloadBtn.addEventListener('click', downloadQRCode);
    elements.resetBtn.addEventListener('click', resetAll);
    
    elements.qrText.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            generateQRCode();
        }
    });
    
    // Auto-generar al cambiar opciones
    [elements.qrSize, elements.qrColor, elements.qrBgColor, elements.qrLevel].forEach(element => {
        element.addEventListener('change', function() {
            if (elements.qrText.value.trim()) {
                generateQRCode();
            }
        });
    });
}

// Función principal para generar el código QR
function generateQRCode() {
    const text = elements.qrText.value.trim();
    
    if (!text) {
        showNotification('Por favor ingresa algún texto o URL', 'warning');
        return;
    }
    
    // Limpiar QR anterior
    elements.qrcodeContainer.innerHTML = '';
    
    // Obtener configuración
    const size = parseInt(elements.qrSize.value);
    const color = elements.qrColor.value;
    const bgColor = elements.qrBgColor.value;
    const level = elements.qrLevel.value;
    
    try {
        // Crear nuevo código QR
        qrcode = new QRCode(elements.qrcodeContainer, {
            text: text,
            width: size,
            height: size,
            colorDark: color,
            colorLight: bgColor,
            correctLevel: QRCode.CorrectLevel[level]
        });
        
        currentQRData = text;
        elements.downloadBtn.disabled = false;
        
        // Guardar configuración
        saveSettings();
        
        // Mostrar notificación de éxito
        showNotification('¡Código QR generado exitosamente!', 'success');
        
        // Añadir efecto de animación
        addQREffect();
        
    } catch (error) {
        console.error('Error al generar el código QR:', error);
        showNotification('Error al generar el código QR', 'error');
    }
}

// Función para descargar el código QR
function downloadQRCode() {
    if (!qrcode) {
        showNotification('Primero genera un código QR', 'warning');
        return;
    }
    
    try {
        const canvas = elements.qrcodeContainer.querySelector('canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.download = `qr-code-${Date.now()}.png`;
            link.href = canvas.toDataURL();
            link.click();
            
            showNotification('¡Código QR descargado!', 'success');
        }
    } catch (error) {
        console.error('Error al descargar:', error);
        showNotification('Error al descargar el código QR', 'error');
    }
}

// Función para resetear todo
function resetAll() {
    // Limpiar campos
    elements.qrText.value = '';
    elements.qrcodeContainer.innerHTML = `
        <div class="placeholder">
            <i class="fas fa-qrcode"></i>
            <p>El código QR aparecerá aquí</p>
        </div>
    `;
    
    // Restablecer valores por defecto
    elements.qrSize.value = '256';
    elements.qrColor.value = '#000000';
    elements.qrBgColor.value = '#ffffff';
    elements.qrLevel.value = 'M';
    
    // Deshabilitar botón de descarga
    elements.downloadBtn.disabled = true;
    qrcode = null;
    currentQRData = '';
    
    // Limpiar configuración guardada
    localStorage.removeItem('qrGeneratorSettings');
    
    showNotification('Todo ha sido reiniciado', 'info');
}

// Función para añadir efectos visuales al QR
function addQREffect() {
    const canvas = elements.qrcodeContainer.querySelector('canvas');
    if (canvas) {
        canvas.style.animation = 'none';
        setTimeout(() => {
            canvas.style.animation = 'fadeIn 0.5s ease-out';
        }, 10);
    }
}

// Función para mostrar notificaciones
function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${getNotificationIcon(type)}"></i>
        <span>${message}</span>
    `;
    
    // Estilos para la notificación
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        z-index: 1000;
        animation: slideInRight 0.3s ease-out;
        background: ${getNotificationColor(type)};
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    `;
    
    document.body.appendChild(notification);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Función auxiliar para obtener iconos de notificación
function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Función auxiliar para obtener colores de notificación
function getNotificationColor(type) {
    const colors = {
        success: 'linear-gradient(135deg, #48bb78, #38a169)',
        error: 'linear-gradient(135deg, #f56565, #e53e3e)',
        warning: 'linear-gradient(135deg, #ed8936, #dd6b20)',
        info: 'linear-gradient(135deg, #4299e1, #3182ce)'
    };
    return colors[type] || colors.info;
}

// Función para guardar configuración
function saveSettings() {
    const settings = {
        size: elements.qrSize.value,
        color: elements.qrColor.value,
        bgColor: elements.qrBgColor.value,
        level: elements.qrLevel.value
    };
    localStorage.setItem('qrGeneratorSettings', JSON.stringify(settings));
}

// Función para cargar configuración guardada
function loadSavedSettings() {
    const saved = localStorage.getItem('qrGeneratorSettings');
    if (saved) {
        try {
            const settings = JSON.parse(saved);
            elements.qrSize.value = settings.size || '256';
            elements.qrColor.value = settings.color || '#000000';
            elements.qrBgColor.value = settings.bgColor || '#ffffff';
            elements.qrLevel.value = settings.level || 'M';
        } catch (error) {
            console.log('Error al cargar configuración guardada');
        }
    }
}

// Añadir estilos de animación para notificaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);