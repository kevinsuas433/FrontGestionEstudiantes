<!--
 * Author: Kevin Suasnavas
 * Fecha: 5-12-2025
 * Version: 1.0
 * Descripción: Componente raíz de la aplicación Vue.js.
 *              Contiene la estructura base y el componente principal Estudiantes.
 -->

<script setup>
// Importación del componente principal Estudiantes
import Estudiantes from './components/Estudiantes.vue'
</script>

<template>
  <!--
   * Estructura principal de la aplicación
   * @div id="app" Contenedor principal de la aplicación Vue
   * @nav Barra de navegación superior
   * @Estudiantes Componente principal que gestiona la lógica de estudiantes
   -->
  <div id="app">
    <!-- Barra de navegación -->
    <nav class="navbar navbar-dark bg-dark">
      <div class="container">
        <a class="navbar-brand" href="#">Sistema de Gestión de Estudiantes - ITQ</a>
      </div>
    </nav>

    <!-- Componente principal de gestión de estudiantes -->
    <Estudiantes />
  </div>
</template>

<style>
/*
 * Importación de frameworks CSS para estilos
 * @import 'bootstrap/dist/css/bootstrap.min.css' Framework Bootstrap para estilos responsivos
 * @import 'bootstrap-icons/font/bootstrap-icons.css' Iconos de Bootstrap para elementos visuales
 */
@import 'bootstrap/dist/css/bootstrap.min.css';
@import 'bootstrap-icons/font/bootstrap-icons.css';
</style>