# 👁️ Monitor de Ojos - Detección en Tiempo Real

Una aplicación web moderna que utiliza inteligencia artificial para detectar si una persona tiene los ojos abiertos o cerrados en tiempo real.

## 🚀 Características

- **Detección en tiempo real** usando Teachable Machine
- **Alarma sonora** cuando los ojos están cerrados por más de 1 segundo
- **Diseño responsivo** que funciona en móviles y escritorio
- **Interfaz moderna** con animaciones y feedback visual
- **Contador de tiempo** y probabilidad de detección
- **Controles manuales** para reiniciar y detener

## 📋 Requisitos

- Navegador moderno (Chrome, Firefox, Safari, Edge)
- Cámara web
- Conexión a internet (para cargar el modelo de IA)
- **HTTPS o localhost** (requerido para acceso a cámara)

## 🛠️ Cómo Ejecutar

### Opción 1: Servidor Local (Recomendado para desarrollo)

1. **Con VS Code:**
   - Instala la extensión "Live Server"
   - Haz clic derecho en `index.html` → "Open with Live Server"

2. **Con Python:**
   ```bash
   # Python 3
   python -m http.server 8000
   # Luego visita http://localhost:8000
   ```

3. **Con Node.js:**
   ```bash
   npx http-server
   # Luego visita http://localhost:8080
   ```

### Opción 2: Servidor Web con HTTPS

Para producción, la aplicación debe ejecutarse en HTTPS:

1. **GitHub Pages** (gratis)
2. **Netlify** (gratis)
3. **Vercel** (gratis)
4. **Tu propio servidor con certificado SSL**

## 🎯 Uso

1. **Abrir la aplicación** en tu navegador
2. **Hacer clic en "Iniciar Detección"**
3. **Permitir acceso a la cámara** cuando el navegador lo solicite
4. **El sistema comenzará a detectar** automáticamente
5. **Si los ojos se cierran por más de 1 segundo**, se activará la alarma

## 🔧 Solución de Problemas

### Error: "Se requiere HTTPS para acceso a cámara"
- **Solución**: Usa `http://localhost` o `http://127.0.0.1` para desarrollo local
- **Alternativa**: Usa un servidor local como Live Server

### Error: "No se pudo acceder a la cámara"
- **Permisos**: Asegúrate de permitir el acceso a la cámara
- **Cámara ocupada**: Cierra otras aplicaciones que usen la cámara
- **Navegador**: Usa una versión actualizada de Chrome, Firefox, Safari o Edge

### Error: "Modelo no cargado"
- **Conexión**: Verifica tu conexión a internet
- **Recargar**: Recarga la página e inténtalo de nuevo

## 📁 Estructura del Proyecto

```
Portafolio_agl/
├── index.html          # Estructura HTML
├── style.css           # Estilos CSS
├── script.js           # Lógica JavaScript
└── README.md           # Este archivo
```

## 🧠 Tecnologías Utilizadas

- **HTML5** - Estructura semántica
- **CSS3** - Diseño responsivo con Grid y Flexbox
- **JavaScript ES6+** - Lógica de aplicación
- **TensorFlow.js** - Motor de IA
- **Teachable Machine** - Modelo de detección de ojos
- **WebRTC** - Acceso a cámara web

## 🎨 Características del Diseño

- **Colores modernos** con gradientes y sombras
- **Animaciones fluidas** para transiciones
- **Diseño responsivo** que se adapta a cualquier pantalla
- **Indicadores visuales** claros para cada estado
- **Tipografía clara** y jerarquía visual

## 🔮 Funcionalidades Futuras

- [ ] Múltiples modelos de detección
- [ ] Configuración de sensibilidad
- [ ] Historial de detecciones
- [ ] Exportación de datos
- [ ] Modo oscuro

## 📞 Soporte

Si encuentras problemas:

1. **Revisa la sección de ayuda** en la aplicación
2. **Verifica los requisitos** del navegador
3. **Asegúrate de usar HTTPS o localhost**
4. **Recarga la página** si persisten los problemas

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

---

**Desarrollado con ❤️ usando Teachable Machine y TensorFlow.js**
