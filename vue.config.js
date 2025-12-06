/*
 * Author: Kevin Suasnavas
 * Fecha: 5-12-2025
 * Version: 1.0
 * Descripción: Archivo de configuración del servidor de desarrollo de Vue.js
 * que establece un proxy para redirigir las solicitudes API al backend Jakarta EE,
 * evitando problemas de CORS durante el desarrollo.
 */

module.exports = {
    devServer: {
        proxy: {
            /*
             * Configuración del proxy para todas las rutas que comiencen con '/api'
             * @property target Define la URL base del servidor backend
             * @property changeOrigin Cambia el origen de la solicitud para evitar restricciones CORS
             * @property pathRewrite Reescribe la ruta de la solicitud para ajustarse al contexto del backend
             */
            '/api': {
                target: 'http://localhost:8080', // URL del servidor Jakarta EE
                changeOrigin: true,
                pathRewrite: {
                    '^/api': '/server-gestion-estudiantes-1.0-SNAPSHOT/api'
                }
            }
        }
    }
}