import { Capacitor } from '@capacitor/core';

import { CapacitorWifi } from '@capgo/capacitor-wifi';

const SSID = "FTTH-47B6";

export const verificarRedCorrecta = async () => {
    if (Capacitor.getPlatform() === 'web') return { success: true };

    try {
        const { ssid } = await CapacitorWifi.getWifiInfo();
        const ssidActual = ssid ? ssid.replace(/"/g, "") : "";

        if (ssidActual === SSID) {
            return { success: true, ssid: ssidActual };
        } else {
            return { success: false, mensaje: `Red incorrecta: ${ssidActual || 'Ninguna'}` };
        }
    } catch (error) {
        return { success: false, mensaje: "Error al leer WiFi" };
    }
};


export const obtenerPotenciaWifi = async () => {
     if (Capacitor.getPlatform() === 'web') return { success: true };
    try {
        const info = await CapacitorWifi.getWifiInfo();
        console.log(`console log 1 ${info}`)
        // level suele venir en un rango de -30 (muy fuerte) a -90 (muy débil)
        const potencia = info.signalStrength;

        console.log(`Potencia actual: ${potencia} dBm`);

        return {
            success: true,
            potencia: potencia,
        };
    } catch (error) {
        return { success: false, mensaje: "No se pudo leer la potencia" };
    }
};