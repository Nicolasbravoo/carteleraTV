/**
 * Utilidades generales para el panel de administración
 */

/**
 * Muestra una notificación toast
 */
function mostrarNotificacion(mensaje, tipo = 'success') {
    const toast = document.getElementById('toast-notification');
    toast.textContent = mensaje;
    toast.className = `toast ${tipo} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

/**
 * Valida las dimensiones de una imagen
 */
function validarDimensionesImagen(archivo, anchoRecomendado, altoRecomendado) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();
        
        reader.onload = (e) => {
            img.src = e.target.result;
        };
        
        img.onload = () => {
            const advertencia = [];
            
            if (img.width !== anchoRecomendado) {
                advertencia.push(`Ancho recomendado: ${anchoRecomendado}px (actual: ${img.width}px)`);
            }
            
            if (img.height !== altoRecomendado) {
                advertencia.push(`Alto recomendado: ${altoRecomendado}px (actual: ${img.height}px)`);
            }
            
            resolve({
                valido: advertencia.length === 0,
                advertencias: advertencia,
                dimensiones: {
                    ancho: img.width,
                    alto: img.height
                }
            });
        };
        
        img.onerror = () => {
            reject(new Error('Error al cargar la imagen'));
        };
        
        reader.readAsDataURL(archivo);
    });
}

/**
 * Convierte un archivo a base64
 */
function convertirArchivoABase64(archivo) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = () => {
            resolve(reader.result);
        };
        
        reader.onerror = (error) => {
            reject(error);
        };
        
        reader.readAsDataURL(archivo);
    });
}

/**
 * Sube una imagen a Firebase Storage
 */
async function subirImagenAStorage(archivo, carpeta) {
    try {
        const nombreArchivo = `${Date.now()}_${archivo.name}`;
        const rutaStorage = `${carpeta}/${nombreArchivo}`;
        const storageRef = storage.ref(rutaStorage);
        
        // Subir el archivo
        const snapshot = await storageRef.put(archivo);
        
        // Obtener la URL de descarga
        const url = await snapshot.ref.getDownloadURL();
        
        return url;
    } catch (error) {
        console.error('Error al subir imagen:', error);
        throw error;
    }
}

/**
 * Elimina una imagen de Firebase Storage usando su URL
 */
async function eliminarImagenDeStorage(imageUrl) {
    try {
        if (!imageUrl) return;
        
        const storageRef = storage.refFromURL(imageUrl);
        await storageRef.delete();
        console.log('Imagen eliminada correctamente');
    } catch (error) {
        console.error('Error al eliminar imagen:', error);
        // No lanzar error para no interrumpir el flujo
    }
}

/**
 * Muestra una vista previa de una imagen
 */
function mostrarVistaPrevia(archivo, elementoPreview) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
        elementoPreview.innerHTML = `<img src="${e.target.result}" alt="Vista previa">`;
        elementoPreview.classList.add('show');
    };
    
    reader.readAsDataURL(archivo);
}

/**
 * Limpia una vista previa de imagen
 */
function limpiarVistaPrevia(elementoPreview) {
    elementoPreview.innerHTML = '';
    elementoPreview.classList.remove('show');
}

/**
 * Formatea un precio para mostrar
 */
function formatearPrecio(precio) {
    return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS'
    }).format(precio);
}

/**
 * Obtiene el nombre del día de la semana
 */
function obtenerNombreDia(numeroDia) {
    const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return dias[numeroDia] || '';
}

/**
 * Muestra un diálogo de confirmación
 */
function confirmarAccion(mensaje) {
    return confirm(mensaje);
}

/**
 * Escapa caracteres HTML para prevenir XSS
 */
function escaparHTML(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}