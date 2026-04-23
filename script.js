import { obtenerUbicacion, calcularDistancia } from "./location.js";
import { obtenerPotenciaWifi, verificarRedCorrecta } from "./wifi.js";

// DOM Elements
const btn = document.getElementById('attendanceBtn');
const message = document.getElementById('message');

// Configuration
const LAT_COPEG = -26.189247;
const LNG_COPEG = -58.134776;
const RADIO_PERMITIDO = 30;

// State
let checkgps = false;
let checkwifi = false;
let isCheckedIn = false;

btn.addEventListener('click', async () => {
    const now = new Date();
    const timeString = now.toLocaleTimeString();

    if (!isCheckedIn) {
        // --- Lógica de ENTRADA ---
        const ubicacion = await obtenerUbicacion();

        if (ubicacion.success) {
            const distancia = calcularDistancia(
                ubicacion.lat,
                ubicacion.lng,
                LAT_COPEG,
                LNG_COPEG
            );

            if (distancia <= RADIO_PERMITIDO) {
                checkgps = true;
                console.log("GPS Check: true - Usuario dentro del radio permitido.");
            } else {
                checkgps = false;
                console.log("GPS Check: false - Usuario fuera de rango.");
                alert(`Validación GPS fallida: Estás a ${distancia.toFixed(0)}m, el máximo es ${RADIO_PERMITIDO}m.`);
                message.textContent = `Estás fuera de rango (${distancia.toFixed(0)}m). Acércate a la estación.`;
                message.style.color = "red";
            }
        } else {
            checkgps = false;
            console.log("GPS Check: false - No se pudo obtener ubicación.");
            alert("Validación GPS fallida: No se pudo obtener tu ubicación. Verifica los permisos o el GPS.");
            message.textContent = "No se pudo obtener la ubicación. Activa tu GPS.";
            message.style.color = "red";
        }

        const wifi = await verificarRedCorrecta();

        if (wifi.success) {
            const potencia = await obtenerPotenciaWifi();
             console.log(`console log 2 ${potencia}`)
            if (potencia.success) {
                if (potencia.potencia < 50) {
                    checkwifi = false;
                    console.log(`WiFi Check: false - Señal muy débil (${potencia.potencia} dBm).`);
                    alert(`Validación WiFi fallida: Señal muy débil (${potencia.potencia} dBm). Acércate al router.`);
                } else {
                    checkwifi = true;
                    console.log(`WiFi Check: true - Red correcta y potencia suficiente (${potencia.potencia} dBm).`);
                }
            } else {
                checkwifi = false;
                console.log("WiFi Check: false - No se pudo medir la potencia.");
                alert("Validación WiFi fallida: No se pudo obtener la potencia de la señal.");
            }
        } else {
            checkwifi = false;
            console.log("WiFi Check: false - Red incorrecta.");
            alert("Validación WiFi fallida: No estás conectado a la red de la empresa.");
        }

        // Validación final de entrada
        if (checkgps && checkwifi) {
            registrarEvento("Entrada", timeString);
            btn.textContent = "Finalizar Jornada";
            btn.className = "btn-end";
            message.textContent = `Entrada registrada a las ${timeString}`;
            message.style.color = "black";
            isCheckedIn = true;
            console.log("Acceso concedido: GPS y WiFi validados correctamente.");
        }

    } else {
        // --- Lógica de SALIDA ---
        registrarEvento("Salida", timeString);
        btn.textContent = "Iniciar Jornada";
        btn.className = "btn-start";
        message.textContent = `Salida registrada a las ${timeString}`;
        isCheckedIn = false;
        console.log("Salida registrada.");
    }
});

function registrarEvento(tipo, hora) {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${tipo}:</strong> ${hora}`;
}