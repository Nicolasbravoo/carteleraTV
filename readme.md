# 🚀 Guía de Inicio Rápido

## Configuración en 5 minutos

### 1️⃣ Crear Proyecto Firebase (2 min)
1. Ve a https://console.firebase.google.com/
2. Click en "Agregar proyecto"
3. Nombra tu proyecto: "mi-cartelera-digital"
4. Continúa y crea el proyecto

### 2️⃣ Habilitar Servicios (1 min)
1. **Realtime Database:**
   - Menú lateral → "Realtime Database"
   - "Crear base de datos"
   - Ubicación: la más cercana
   - Modo de prueba → Habilitar

2. **Storage:**
   - Menú lateral → "Storage"
   - "Comenzar"
   - Modo de prueba → Habilitar

### 3️⃣ Obtener Credenciales (1 min)
1. Click en ⚙️ (Configuración del proyecto)
2. Scroll a "Tus apps"
3. Click en el ícono web "</>
4. Registra tu app: "Cartelera Digital"
5. **COPIA TODO EL CÓDIGO firebaseConfig**

### 4️⃣ Configurar el Código (1 min)
Edita estos 2 archivos y pega tus credenciales:

**Archivo 1:** `cartelera/js/firebase-config.js`
**Archivo 2:** `admin/js/firebase-config.js`

Reemplaza:
```javascript
const firebaseConfig = {
    apiKey: "PEGA_TU_API_KEY",
    authDomain: "PEGA_TU_AUTH_DOMAIN",
    databaseURL: "PEGA_TU_DATABASE_URL",
    projectId: "PEGA_TU_PROJECT_ID",
    storageBucket: "PEGA_TU_STORAGE_BUCKET",
    messagingSenderId: "PEGA_TU_SENDER_ID",
    appId: "PEGA_TU_APP_ID"
};
```

### 5️⃣ Desplegar en Firebase Hosting

**Opción A - Desde la terminal:**
```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Inicializar (desde carpeta del proyecto)
firebase init hosting
# → Selecciona tu proyecto
# → Directorio público: "." (punto)
# → ¿SPA?: No
# → No sobrescribir archivos

# Desplegar
firebase deploy
```

**Opción B - Usar Firebase Console:**
1. Abre la carpeta del proyecto en tu navegador de archivos
2. Arrastra toda la carpeta a Firebase Console → Hosting
3. Sigue las instrucciones

### 6️⃣ ¡Listo! Accede a tu Cartelera

Tus URLs serán algo como:
- **Panel Admin:** https://mi-cartelera-digital.web.app/admin
- **Cartelera:** https://mi-cartelera-digital.web.app/cartelera

## 📝 Primeros Pasos

### Agregar tu primer producto:
1. Abre el panel admin
2. Click en "+ Agregar Producto"
3. Completa nombre y precio
4. Sube una imagen PNG (800x800px recomendado)
5. ¡Guarda!

### Ver tu producto en la cartelera:
1. Abre la cartelera en otra pestaña
2. Presiona F11 para pantalla completa
3. ¡Verás tu producto con animación!

### Crear una campaña promocional:
1. Panel admin → Pestaña "Campañas"
2. Click "+ Agregar Campaña"
3. Sube imagen promocional (1920x1080px)
4. Selecciona días de la semana
5. ¡Guarda y se mostrará automáticamente!

## ⚠️ Soluciones Rápidas

**No veo productos en la cartelera:**
- ✅ Verifica que el producto esté "habilitado" (estado verde)
- ✅ Abre la consola del navegador (F12) y busca errores
- ✅ Revisa que las credenciales sean las mismas en ambos archivos

**Error al subir imágenes:**
- ✅ Verifica Storage en Firebase Console
- ✅ Confirma que storageBucket esté bien configurado
- ✅ Revisa las reglas de Storage (deben permitir escritura)

**Los cambios no aparecen en tiempo real:**
- ✅ Refresca la página de la cartelera
- ✅ Verifica databaseURL en firebase-config.js
- ✅ Revisa las reglas de Realtime Database

## 🎨 Tips de Diseño

**Mejores Resultados:**
- Productos: PNG transparente, 800x800px
- Campañas: JPG/PNG, 1920x1080px
- Fondo: Imagen de alta resolución

**Orientación de Pantalla:**
- Horizontal: Para TVs normales
- Vertical Derecha: TV rotada 90° sentido horario
- Vertical Izquierda: TV rotada 90° sentido antihorario

---

## 🆘 ¿Necesitas Ayuda?

Revisa el **README.md** completo para documentación detallada.

¡Disfruta tu cartelera digital! 🎉