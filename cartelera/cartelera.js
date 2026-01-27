/**
 * Cartelera Digital - Lógica principal
 * Maneja la visualización de productos y campañas
 */

class CarteleraDigital {
    constructor() {
        this.productos = [];
        this.productosActivos = [];
        this.campanasActivas = [];
        this.configuracion = {
            orientacion: 'horizontal',
            tiempoMuestra: 5000, // 5 segundos por defecto
            fondoUrl: ''
        };
        this.productoActualIndex = 0;
        this.intervaloProductos = null;
        
        this.init();
    }

    /**
     * Inicializa la cartelera
     */
    init() {
        this.cargarConfiguracion();
        this.cargarProductos();
        this.cargarCampanas();
        this.escucharCambios();
    }

    /**
     * Carga la configuración desde Firebase
     */
    cargarConfiguracion() {
        database.ref('configuracion').on('value', (snapshot) => {
            const config = snapshot.val();
            if (config) {
                this.configuracion = { ...this.configuracion, ...config };
                this.aplicarConfiguracion();
            }
        });
    }

    /**
     * Aplica la configuración de orientación y fondo
     */
    aplicarConfiguracion() {
        const container = document.getElementById('cartelera-container');
        const fondo = document.getElementById('fondo-estatico');
        
        // Remover clases de orientación previas
        container.classList.remove('orientacion-horizontal', 'orientacion-vertical-derecha', 'orientacion-vertical-izquierda');
        
        // Aplicar nueva orientación
        container.classList.add(`orientacion-${this.configuracion.orientacion}`);
        
        // Aplicar fondo
        if (this.configuracion.fondoUrl) {
            fondo.style.backgroundImage = `url(${this.configuracion.fondoUrl})`;
        }
    }

    /**
     * Carga los productos desde Firebase
     */
    cargarProductos() {
        database.ref('productos').on('value', (snapshot) => {
            const productosData = snapshot.val();
            if (productosData) {
                this.productos = Object.keys(productosData).map(key => ({
                    id: key,
                    ...productosData[key]
                }));
                
                this.actualizarProductosActivos();
            }
        });
    }

    /**
     * Actualiza la lista de productos activos y habilitados
     */
    actualizarProductosActivos() {
        this.productosActivos = this.productos.filter(p => p.habilitado === true);
        
        if (this.productosActivos.length > 0) {
            this.iniciarRotacionProductos();
        } else {
            this.detenerRotacionProductos();
        }
    }

    /**
     * Carga las campañas desde Firebase
     */
    cargarCampanas() {
        database.ref('campanas').on('value', (snapshot) => {
            const campanasData = snapshot.val();
            if (campanasData) {
                const campanas = Object.keys(campanasData).map(key => ({
                    id: key,
                    ...campanasData[key]
                }));
                
                this.verificarCampanasActivas(campanas);
            }
        });
    }

    /**
     * Verifica qué campañas están activas según el día actual
     */
    verificarCampanasActivas(campanas) {
        const hoy = new Date();
        const diaSemana = hoy.getDay(); // 0 = Domingo, 1 = Lunes, etc.
        
        this.campanasActivas = campanas.filter(campana => {
            if (!campana.habilitado) return false;
            
            // Verificar si hoy está en el rango de días
            return campana.diasActivos && campana.diasActivos.includes(diaSemana);
        });
        
        this.mostrarCampana();
    }

    /**
     * Muestra la campaña activa si existe
     */
    mostrarCampana() {
        const overlay = document.getElementById('campana-overlay');
        
        if (this.campanasActivas.length > 0) {
            const campana = this.campanasActivas[0]; // Mostrar la primera campaña activa
            overlay.style.backgroundImage = `url(${campana.imagenUrl})`;
            overlay.classList.remove('hidden');
            overlay.classList.add('mostrar');
        } else {
            overlay.classList.remove('mostrar');
            setTimeout(() => overlay.classList.add('hidden'), 800);
        }
    }

    /**
     * Inicia la rotación de productos
     */
    iniciarRotacionProductos() {
        this.detenerRotacionProductos();
        this.mostrarProducto(0);
        
        this.intervaloProductos = setInterval(() => {
            this.productoActualIndex = (this.productoActualIndex + 1) % this.productosActivos.length;
            this.mostrarProducto(this.productoActualIndex);
        }, this.configuracion.tiempoMuestra);
    }

    /**
     * Detiene la rotación de productos
     */
    detenerRotacionProductos() {
        if (this.intervaloProductos) {
            clearInterval(this.intervaloProductos);
            this.intervaloProductos = null;
        }
    }

    /**
     * Muestra un producto específico con animación
     */
    mostrarProducto(index) {
        const container = document.getElementById('productos-container');
        const producto = this.productosActivos[index];
        
        if (!producto) return;
        
        // Limpiar producto anterior con animación de salida
        const productoAnterior = container.querySelector('.producto-item');
        if (productoAnterior) {
            this.animarSalida(productoAnterior, () => {
                productoAnterior.remove();
            });
        }
        
        // Crear nuevo elemento de producto
        const productoElement = this.crearElementoProducto(producto);
        container.appendChild(productoElement);
        
        // Animar entrada después de un breve delay
        setTimeout(() => {
            this.animarEntrada(productoElement);
        }, 100);
    }

    /**
     * Crea el elemento HTML para un producto
     */
    crearElementoProducto(producto) {
        const div = document.createElement('div');
        div.className = 'producto-item';
        div.style.width = '80%';
        div.style.height = '80%';
        div.style.top = '10%';
        div.style.left = '10%';
        
        const img = document.createElement('img');
        img.src = producto.imagenUrl;
        img.alt = producto.nombre;
        img.className = 'producto-imagen';
        
        const nombre = document.createElement('div');
        nombre.className = 'producto-nombre';
        nombre.textContent = producto.nombre;
        
        const precio = document.createElement('div');
        precio.className = 'producto-precio';
        precio.textContent = `$${producto.precio}`;
        
        div.appendChild(img);
        div.appendChild(nombre);
        div.appendChild(precio);
        
        return div;
    }

    /**
     * Anima la entrada de un producto
     */
    animarEntrada(elemento) {
        const animaciones = ['animate-in-right', 'animate-in-left', 'animate-fade-in'];
        const animacionAleatoria = animaciones[Math.floor(Math.random() * animaciones.length)];
        elemento.classList.add(animacionAleatoria);
    }

    /**
     * Anima la salida de un producto
     */
    animarSalida(elemento, callback) {
        const animaciones = ['animate-out-right', 'animate-out-left', 'animate-fade-out'];
        const animacionAleatoria = animaciones[Math.floor(Math.random() * animaciones.length)];
        elemento.classList.add(animacionAleatoria);
        
        setTimeout(() => {
            if (callback) callback();
        }, 800);
    }

    /**
     * Escucha cambios en tiempo real
     */
    escucharCambios() {
        // Los listeners ya están configurados en los métodos de carga
        console.log('Cartelera digital inicializada y escuchando cambios');
    }
}

// Inicializar la cartelera cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    const cartelera = new CarteleraDigital();
});