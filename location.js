import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';

export const obtenerUbicacion = async () => {
    try {
        // 1. Manejo de Permisos según la plataforma
        if (Capacitor.getPlatform() !== 'web') {
            const permissionStatus = await Geolocation.requestPermissions();
            if (permissionStatus.location !== 'granted') {
                alert("Permiso de ubicación denegado en el móvil.");
                return { success: false, error: 'Permiso denegado' };
            }
        }

        // 2. Obtener posición actual (En web esto pide permiso automáticamente)
        const coordinates = await Geolocation.getCurrentPosition({
            enableHighAccuracy: true,
            timeout: 10000
        });

        // 3. Extraer coordenadas
        const lat = coordinates.coords.latitude;
        const lng = coordinates.coords.longitude;

        console.log(`Latitud: ${lat}, Longitud: ${lng}`);
        
        // Retornamos el objeto con la estructura que espera tu script.js
        return { 
            success: true, 
            lat: lat, 
            lng: lng 
        };

    } catch (error) {
        console.error("Error obteniendo ubicación", error);
        alert("Error: Asegúrate de tener el GPS encendido.");
        
        // Siempre retornamos success: false para que el if(ubicacion.success) no explote
        return {
            success: false,
            error: error.message
        };
    }
};

export const calcularDistancia = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Radio de la Tierra en metros
    const phi1 = lat1 * Math.PI / 180;
    const phi2 = lat2 * Math.PI / 180;
    const deltaPhi = (lat2 - lat1) * Math.PI / 180;
    const deltaLambda = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
              Math.cos(phi1) * Math.cos(phi2) *
              Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Resultado en metros
};

// Ejemplo de uso en tu botón de asistencia
/*document.getElementById('attendanceBtn').addEventListener('click', async () => {
    const ubicacion = await obtenerUbicacion();
    if (ubicacion) {
        // Aquí enviarías la latitud y longitud a tu base de datos
        console.log("Registrando asistencia con GPS...");
    }
});*/