/*
 * Author: Kevin Suasnavas
 * Fecha: 5-12-2025
 * Version: 1.0
 * Descripción: Punto de entrada principal de la aplicación Vue.js.
 *              Importa y configura la aplicación Vue, montándola en el DOM.
 */

// Importación de estilos globales
import './assets/global.css'

// Importación de funciones de Vue.js
import { createApp } from 'vue'
// Importación del componente principal de la aplicación
import App from './App.vue'

/*
 * Creación y montaje de la aplicación Vue.js
 * @function createApp Crea una instancia de la aplicación Vue
 * @param {Component} App Componente raíz de la aplicación
 * @method mount Monta la aplicación en el elemento con id 'app' en el DOM
 */
createApp(App).mount('#app')
