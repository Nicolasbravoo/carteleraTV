const producto = document.getElementById("producto");
const precio = document.getElementById("precio");

async function cargarDatos() {
    try {
        const res = await fetch("datos.json?_=" + Date.now());
        const data = await res.json();

        producto.textContent = data.producto;
        precio.textContent = data.precio;
    } catch (e) {
        console.error("Error leyendo datos:", e);
    }
}

cargarDatos();
setInterval(cargarDatos, 10000);
