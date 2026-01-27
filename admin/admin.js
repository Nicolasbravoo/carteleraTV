/**
 * Panel de Administración - Lógica principal
 * Gestiona productos, campañas y configuración de la cartelera
 */

class AdminPanel {
    constructor() {
        this.productoEditando = null;
        this.campanaEditando = null;
        this.init();
    }

    /**
     * Inicializa el panel de administración
     */
    init() {
        this.configurarEventListeners();
        this.cargarProductos();
        this.cargarCampanas();
        this.cargarConfiguracion();
    }

    /**
     * Configura todos los event listeners
     */
    configurarEventListeners() {
        // Navegación de pestañas
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.cambiarPestana(e.target.dataset.tab));
        });

        // Botones de agregar
        document.getElementById('btn-agregar-producto').addEventListener('click', () => this.abrirModalProducto());
        document.getElementById('btn-agregar-campana').addEventListener('click', () => this.abrirModalCampana());

        // Formularios
        document.getElementById('form-producto').addEventListener('submit', (e) => this.guardarProducto(e));
        document.getElementById('form-campana').addEventListener('submit', (e) => this.guardarCampana(e));
        document.getElementById('btn-guardar-configuracion').addEventListener('click', () => this.guardarConfiguracion());

        // Cerrar modales
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => this.cerrarModal(e.target.dataset.modal));
        });

        // Cerrar modal al hacer clic fuera
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.cerrarModal(modal.id);
                }
            });
        });

        // Preview de imágenes
        document.getElementById('producto-imagen').addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.validarYMostrarPreviewProducto(e.target.files[0]);
            }
        });

        document.getElementById('campana-imagen').addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.validarYMostrarPreviewCampana(e.target.files[0]);
            }
        });

        document.getElementById('fondo-cartelera').addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                mostrarVistaPrevia(e.target.files[0], document.getElementById('fondo-preview'));
            }
        });
    }

    /**
     * Cambia entre pestañas
     */
    cambiarPestana(tabId) {
        // Actualizar botones
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');

        // Actualizar contenido
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`tab-${tabId}`).classList.add('active');
    }

    /**
     * Carga los productos desde Firebase
     */
    cargarProductos() {
        database.ref('productos').on('value', (snapshot) => {
            const productos = snapshot.val();
            this.renderizarProductos(productos);
        });
    }

    /**
     * Renderiza la lista de productos
     */
    renderizarProductos(productos) {
        const contenedor = document.getElementById('productos-list');
        
        if (!productos) {
            contenedor.innerHTML = '<p style="text-align: center; color: #6c757d;">No hay productos registrados.</p>';
            return;
        }

        const productosArray = Object.keys(productos).map(key => ({
            id: key,
            ...productos[key]
        }));

        contenedor.innerHTML = productosArray.map(producto => `
            <div class="producto-card ${!producto.habilitado ? 'deshabilitado' : ''}">
                <div class="producto-imagen-container">
                    <img src="${producto.imagenUrl}" alt="${escaparHTML(producto.nombre)}">
                </div>
                <div class="producto-info">
                    <h3>${escaparHTML(producto.nombre)}</h3>
                    <div class="producto-precio-display">${formatearPrecio(producto.precio)}</div>
                    <span class="producto-estado ${producto.habilitado ? 'activo' : 'inactivo'}">
                        ${producto.habilitado ? 'Activo' : 'Inactivo'}
                    </span>
                    <div class="producto-acciones">
                        <button class="btn btn-primary btn-small" onclick="adminPanel.editarProducto('${producto.id}')">
                            Editar
                        </button>
                        <button class="btn btn-${producto.habilitado ? 'warning' : 'success'} btn-small" 
                                onclick="adminPanel.toggleProducto('${producto.id}', ${!producto.habilitado})">
                            ${producto.habilitado ? 'Deshabilitar' : 'Habilitar'}
                        </button>
                        <button class="btn btn-danger btn-small" onclick="adminPanel.eliminarProducto('${producto.id}', '${producto.imagenUrl}')">
                            Eliminar
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    /**
     * Abre el modal para agregar/editar producto
     */
    abrirModalProducto(producto = null) {
        this.productoEditando = producto;
        const modal = document.getElementById('modal-producto');
        const titulo = document.getElementById('modal-producto-titulo');
        const form = document.getElementById('form-producto');

        if (producto) {
            titulo.textContent = 'Editar Producto';
            document.getElementById('producto-id').value = producto.id;
            document.getElementById('producto-nombre').value = producto.nombre;
            document.getElementById('producto-precio').value = producto.precio;
            document.getElementById('producto-habilitado').checked = producto.habilitado;
            
            // Mostrar imagen actual
            const preview = document.getElementById('producto-imagen-preview');
            preview.innerHTML = `<img src="${producto.imagenUrl}" alt="Imagen actual">`;
            preview.classList.add('show');
        } else {
            titulo.textContent = 'Agregar Producto';
            form.reset();
            limpiarVistaPrevia(document.getElementById('producto-imagen-preview'));
        }

        modal.classList.add('show');
    }

    /**
     * Edita un producto existente
     */
    async editarProducto(productoId) {
        const snapshot = await database.ref(`productos/${productoId}`).once('value');
        const producto = { id: productoId, ...snapshot.val() };
        this.abrirModalProducto(producto);
    }

    /**
     * Guarda un producto (crear o actualizar)
     */
    async guardarProducto(e) {
        e.preventDefault();

        try {
            const productoId = document.getElementById('producto-id').value;
            const nombre = document.getElementById('producto-nombre').value;
            const precio = parseFloat(document.getElementById('producto-precio').value);
            const habilitado = document.getElementById('producto-habilitado').checked;
            const archivoImagen = document.getElementById('producto-imagen').files[0];

            let imagenUrl;

            // Si hay nueva imagen, subirla
            if (archivoImagen) {
                imagenUrl = await subirImagenAStorage(archivoImagen, 'productos');
                
                // Si estamos editando, eliminar imagen anterior
                if (productoId && this.productoEditando) {
                    await eliminarImagenDeStorage(this.productoEditando.imagenUrl);
                }
            } else if (productoId && this.productoEditando) {
                // Mantener imagen existente
                imagenUrl = this.productoEditando.imagenUrl;
            } else {
                mostrarNotificacion('Debe seleccionar una imagen', 'error');
                return;
            }

            const productoData = {
                nombre,
                precio,
                habilitado,
                imagenUrl,
                fechaActualizacion: new Date().toISOString()
            };

            // Crear o actualizar
            if (productoId) {
                await database.ref(`productos/${productoId}`).update(productoData);
                mostrarNotificacion('Producto actualizado correctamente');
            } else {
                await database.ref('productos').push(productoData);
                mostrarNotificacion('Producto agregado correctamente');
            }

            this.cerrarModal('modal-producto');
        } catch (error) {
            console.error('Error al guardar producto:', error);
            mostrarNotificacion('Error al guardar el producto', 'error');
        }
    }

    /**
     * Alterna el estado habilitado/deshabilitado de un producto
     */
    async toggleProducto(productoId, nuevoEstado) {
        try {
            await database.ref(`productos/${productoId}`).update({
                habilitado: nuevoEstado
            });
            
            mostrarNotificacion(`Producto ${nuevoEstado ? 'habilitado' : 'deshabilitado'} correctamente`);
        } catch (error) {
            console.error('Error al cambiar estado:', error);
            mostrarNotificacion('Error al cambiar el estado', 'error');
        }
    }

    /**
     * Elimina un producto
     */
    async eliminarProducto(productoId, imagenUrl) {
        if (!confirmarAccion('¿Está seguro de eliminar este producto?')) {
            return;
        }

        try {
            await database.ref(`productos/${productoId}`).remove();
            await eliminarImagenDeStorage(imagenUrl);
            mostrarNotificacion('Producto eliminado correctamente');
        } catch (error) {
            console.error('Error al eliminar producto:', error);
            mostrarNotificacion('Error al eliminar el producto', 'error');
        }
    }

    /**
     * Valida y muestra preview de imagen de producto
     */
    async validarYMostrarPreviewProducto(archivo) {
        try {
            const validacion = await validarDimensionesImagen(archivo, 800, 800);
            
            if (!validacion.valido) {
                mostrarNotificacion('Advertencia: ' + validacion.advertencias.join(', '), 'warning');
            }
            
            mostrarVistaPrevia(archivo, document.getElementById('producto-imagen-preview'));
        } catch (error) {
            console.error('Error al validar imagen:', error);
            mostrarNotificacion('Error al procesar la imagen', 'error');
        }
    }

    /**
     * Carga las campañas desde Firebase
     */
    cargarCampanas() {
        database.ref('campanas').on('value', (snapshot) => {
            const campanas = snapshot.val();
            this.renderizarCampanas(campanas);
        });
    }

    /**
     * Renderiza la lista de campañas
     */
    renderizarCampanas(campanas) {
        const contenedor = document.getElementById('campanas-list');
        
        if (!campanas) {
            contenedor.innerHTML = '<p style="text-align: center; color: #6c757d;">No hay campañas registradas.</p>';
            return;
        }

        const campanasArray = Object.keys(campanas).map(key => ({
            id: key,
            ...campanas[key]
        }));

        contenedor.innerHTML = campanasArray.map(campana => {
            const diasHTML = campana.diasActivos ? 
                campana.diasActivos.map(dia => `<span class="dia-badge">${obtenerNombreDia(dia)}</span>`).join('') :
                '<span style="color: #6c757d;">Sin días configurados</span>';

            return `
                <div class="campana-card ${!campana.habilitado ? 'deshabilitado' : ''}">
                    <div class="campana-imagen-container">
                        <img src="${campana.imagenUrl}" alt="${escaparHTML(campana.nombre)}">
                    </div>
                    <div class="campana-info">
                        <h3>${escaparHTML(campana.nombre)}</h3>
                        <span class="producto-estado ${campana.habilitado ? 'activo' : 'inactivo'}">
                            ${campana.habilitado ? 'Activa' : 'Inactiva'}
                        </span>
                        <div class="campana-dias">
                            ${diasHTML}
                        </div>
                    </div>
                    <div class="campana-acciones">
                        <button class="btn btn-primary btn-small" onclick="adminPanel.editarCampana('${campana.id}')">
                            Editar
                        </button>
                        <button class="btn btn-${campana.habilitado ? 'warning' : 'success'} btn-small" 
                                onclick="adminPanel.toggleCampana('${campana.id}', ${!campana.habilitado})">
                            ${campana.habilitado ? 'Deshabilitar' : 'Habilitar'}
                        </button>
                        <button class="btn btn-danger btn-small" onclick="adminPanel.eliminarCampana('${campana.id}', '${campana.imagenUrl}')">
                            Eliminar
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * Abre el modal para agregar/editar campaña
     */
    abrirModalCampana(campana = null) {
        this.campanaEditando = campana;
        const modal = document.getElementById('modal-campana');
        const titulo = document.getElementById('modal-campana-titulo');
        const form = document.getElementById('form-campana');

        // Limpiar checkboxes de días
        document.querySelectorAll('input[name="dia"]').forEach(checkbox => {
            checkbox.checked = false;
        });

        if (campana) {
            titulo.textContent = 'Editar Campaña';
            document.getElementById('campana-id').value = campana.id;
            document.getElementById('campana-nombre').value = campana.nombre;
            document.getElementById('campana-habilitado').checked = campana.habilitado;
            
            // Marcar días activos
            if (campana.diasActivos) {
                campana.diasActivos.forEach(dia => {
                    const checkbox = document.querySelector(`input[name="dia"][value="${dia}"]`);
                    if (checkbox) checkbox.checked = true;
                });
            }
            
            // Mostrar imagen actual
            const preview = document.getElementById('campana-imagen-preview');
            preview.innerHTML = `<img src="${campana.imagenUrl}" alt="Imagen actual">`;
            preview.classList.add('show');
        } else {
            titulo.textContent = 'Agregar Campaña';
            form.reset();
            limpiarVistaPrevia(document.getElementById('campana-imagen-preview'));
        }

        modal.classList.add('show');
    }

    /**
     * Edita una campaña existente
     */
    async editarCampana(campanaId) {
        const snapshot = await database.ref(`campanas/${campanaId}`).once('value');
        const campana = { id: campanaId, ...snapshot.val() };
        this.abrirModalCampana(campana);
    }

    /**
     * Guarda una campaña (crear o actualizar)
     */
    async guardarCampana(e) {
        e.preventDefault();

        try {
            const campanaId = document.getElementById('campana-id').value;
            const nombre = document.getElementById('campana-nombre').value;
            const habilitado = document.getElementById('campana-habilitado').checked;
            const archivoImagen = document.getElementById('campana-imagen').files[0];

            // Obtener días seleccionados
            const diasActivos = Array.from(document.querySelectorAll('input[name="dia"]:checked'))
                .map(checkbox => parseInt(checkbox.value));

            if (diasActivos.length === 0) {
                mostrarNotificacion('Debe seleccionar al menos un día', 'error');
                return;
            }

            let imagenUrl;

            // Si hay nueva imagen, subirla
            if (archivoImagen) {
                imagenUrl = await subirImagenAStorage(archivoImagen, 'campanas');
                
                // Si estamos editando, eliminar imagen anterior
                if (campanaId && this.campanaEditando) {
                    await eliminarImagenDeStorage(this.campanaEditando.imagenUrl);
                }
            } else if (campanaId && this.campanaEditando) {
                // Mantener imagen existente
                imagenUrl = this.campanaEditando.imagenUrl;
            } else {
                mostrarNotificacion('Debe seleccionar una imagen', 'error');
                return;
            }

            const campanaData = {
                nombre,
                habilitado,
                diasActivos,
                imagenUrl,
                fechaActualizacion: new Date().toISOString()
            };

            // Crear o actualizar
            if (campanaId) {
                await database.ref(`campanas/${campanaId}`).update(campanaData);
                mostrarNotificacion('Campaña actualizada correctamente');
            } else {
                await database.ref('campanas').push(campanaData);
                mostrarNotificacion('Campaña agregada correctamente');
            }

            this.cerrarModal('modal-campana');
        } catch (error) {
            console.error('Error al guardar campaña:', error);
            mostrarNotificacion('Error al guardar la campaña', 'error');
        }
    }

    /**
     * Alterna el estado habilitado/deshabilitado de una campaña
     */
    async toggleCampana(campanaId, nuevoEstado) {
        try {
            await database.ref(`campanas/${campanaId}`).update({
                habilitado: nuevoEstado
            });
            
            mostrarNotificacion(`Campaña ${nuevoEstado ? 'habilitada' : 'deshabilitada'} correctamente`);
        } catch (error) {
            console.error('Error al cambiar estado:', error);
            mostrarNotificacion('Error al cambiar el estado', 'error');
        }
    }

    /**
     * Elimina una campaña
     */
    async eliminarCampana(campanaId, imagenUrl) {
        if (!confirmarAccion('¿Está seguro de eliminar esta campaña?')) {
            return;
        }

        try {
            await database.ref(`campanas/${campanaId}`).remove();
            await eliminarImagenDeStorage(imagenUrl);
            mostrarNotificacion('Campaña eliminada correctamente');
        } catch (error) {
            console.error('Error al eliminar campaña:', error);
            mostrarNotificacion('Error al eliminar la campaña', 'error');
        }
    }

    /**
     * Valida y muestra preview de imagen de campaña
     */
    async validarYMostrarPreviewCampana(archivo) {
        try {
            const validacion = await validarDimensionesImagen(archivo, 1920, 1080);
            
            if (!validacion.valido) {
                mostrarNotificacion('Advertencia: ' + validacion.advertencias.join(', '), 'warning');
            }
            
            mostrarVistaPrevia(archivo, document.getElementById('campana-imagen-preview'));
        } catch (error) {
            console.error('Error al validar imagen:', error);
            mostrarNotificacion('Error al procesar la imagen', 'error');
        }
    }

    /**
     * Carga la configuración desde Firebase
     */
    cargarConfiguracion() {
        database.ref('configuracion').once('value', (snapshot) => {
            const config = snapshot.val();
            
            if (config) {
                document.getElementById('orientacion-pantalla').value = config.orientacion || 'horizontal';
                document.getElementById('tiempo-muestra').value = (config.tiempoMuestra || 5000) / 1000;
                
                if (config.fondoUrl) {
                    const preview = document.getElementById('fondo-preview');
                    preview.innerHTML = `<img src="${config.fondoUrl}" alt="Fondo actual">`;
                    preview.classList.add('show');
                }
            }
        });
    }

    /**
     * Guarda la configuración
     */
    async guardarConfiguracion() {
        try {
            const orientacion = document.getElementById('orientacion-pantalla').value;
            const tiempoMuestra = parseInt(document.getElementById('tiempo-muestra').value) * 1000;
            const archivoFondo = document.getElementById('fondo-cartelera').files[0];

            let fondoUrl;

            // Si hay nuevo fondo, subirlo
            if (archivoFondo) {
                fondoUrl = await subirImagenAStorage(archivoFondo, 'configuracion');
                
                // Eliminar fondo anterior si existe
                const configAnterior = await database.ref('configuracion/fondoUrl').once('value');
                if (configAnterior.val()) {
                    await eliminarImagenDeStorage(configAnterior.val());
                }
            } else {
                // Mantener fondo existente
                const configAnterior = await database.ref('configuracion/fondoUrl').once('value');
                fondoUrl = configAnterior.val() || '';
            }

            const configData = {
                orientacion,
                tiempoMuestra,
                fondoUrl,
                fechaActualizacion: new Date().toISOString()
            };

            await database.ref('configuracion').set(configData);
            mostrarNotificacion('Configuración guardada correctamente');
        } catch (error) {
            console.error('Error al guardar configuración:', error);
            mostrarNotificacion('Error al guardar la configuración', 'error');
        }
    }

    /**
     * Cierra un modal
     */
    cerrarModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('show');
        
        // Limpiar formularios
        if (modalId === 'modal-producto') {
            document.getElementById('form-producto').reset();
            limpiarVistaPrevia(document.getElementById('producto-imagen-preview'));
        } else if (modalId === 'modal-campana') {
            document.getElementById('form-campana').reset();
            limpiarVistaPrevia(document.getElementById('campana-imagen-preview'));
        }
    }
}

// Inicializar el panel cuando el DOM esté listo
let adminPanel;
document.addEventListener('DOMContentLoaded', () => {
    adminPanel = new AdminPanel();
});