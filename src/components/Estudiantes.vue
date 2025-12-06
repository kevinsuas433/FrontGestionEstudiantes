<!--
 * Author: Kevin Suasnavas
 * Fecha: 5-12-2025
 * Version: 1.0
 * Descripción: Componente principal de Vue.js que gestiona la interfaz de usuario
 * para el Sistema de Gestión de Estudiantes. Incluye formulario CRUD, validación
 * de cédula ecuatoriana y comunicación con la API REST backend.
 -->

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

/*
 * URL base de la API REST para el recurso de estudiantes
 * @constant API_URL Define el endpoint principal para las operaciones CRUD
 */
const API_URL = 'http://localhost:8080/server-gestion-estudiantes-1.0-SNAPSHOT/api/estudiantes'

/*
 * Variables reactivas del componente
 * @ref estudiantes Lista de estudiantes cargados desde la API
 * @ref estudiante Objeto temporal para formulario de creación/edición
 * @ref editando Bandera que indica si se está editando un registro existente
 * @ref eliminandoCedulas Conjunto de cédulas en proceso de eliminación (para feedback visual)
 */
const estudiantes = ref([])
const estudiante = ref({
  cedula: '',
  nombre: '',
  correo: '',
  edad: '',
  activo: true
})
const editando = ref(false)
const eliminandoCedulas = ref(new Set())

/*
 * Hook del ciclo de vida que se ejecuta cuando el componente se monta en el DOM
 * Llama a la función para cargar la lista de estudiantes al iniciar
 */
onMounted(() => {
  cargarEstudiantes()
})

/*
 * Función asíncrona para obtener todos los estudiantes desde la API
 * @async
 * @function cargarEstudiantes
 * @description Realiza una petición GET a la API y actualiza la lista local
 *              Si hay error, carga datos de ejemplo para demostración
 */
const cargarEstudiantes = async () => {
  try {
    const response = await axios.get(API_URL)
    estudiantes.value = response.data
  } catch (error) {
    console.error('Error al cargar estudiantes:', error)
    // Datos de ejemplo si hay error al cargar
    estudiantes.value = [
      { cedula: '1723456789', nombre: 'Juan Pérez', correo: 'juan@itq.edu.ec', edad: 22, activo: true },
      { cedula: '1701234567', nombre: 'María Gómez', correo: 'maria@itq.edu.ec', edad: 21, activo: true },
      { cedula: '1754321098', nombre: 'Carlos Ruiz', correo: 'carlos@itq.edu.ec', edad: 23, activo: false }
    ]
  }
}

/*
 * Función para validar la estructura y dígito verificador de una cédula ecuatoriana
 * @function validarCedula
 * @param {string} cedula - La cédula a validar
 * @returns {string|null} Mensaje de error si la cédula es inválida, null si es válida
 * @description Implementa el algoritmo oficial de validación de cédulas ecuatorianas
 */
const validarCedula = (cedula) => {
  if (!cedula || cedula.length !== 10) {
    return 'La cédula debe tener 10 dígitos';
  }

  if (!/^\d+$/.test(cedula)) {
    return 'La cédula debe contener solo números';
  }

  // Algoritmo de validación de cédula
  const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  const verificador = parseInt(cedula.charAt(9));
  let suma = 0;

  for (let i = 0; i < 9; i++) {
    const valor = parseInt(cedula.charAt(i)) * coeficientes[i];
    suma += valor > 9 ? valor - 9 : valor;
  }

  const digitoCalculado = suma % 10 === 0 ? 0 : 10 - (suma % 10);

  if (digitoCalculado !== verificador) {
    return 'Cédula ecuatoriana inválida';
  }
  // Return Cedula Válida
  return null;
}

/*
 * Función principal para guardar o actualizar un estudiante
 * @async
 * @function guardarEstudiante
 * @description Valida los datos del formulario y envía la petición POST/PUT a la API
 *              Maneja errores de validación y duplicación de cédulas
 */
const guardarEstudiante = async () => {
  try {
    // Validar cédula antes de enviar
    const errorCedula = validarCedula(estudiante.value.cedula);
    if (errorCedula) {
      alert('Error en cédula: ' + errorCedula);
      return;
    }

    // Preparar datos para enviar
    const datosParaEnviar = {
      cedula: estudiante.value.cedula.trim(),
      nombre: estudiante.value.nombre.trim(),
      correo: estudiante.value.correo.trim(),
      edad: parseInt(estudiante.value.edad),
      activo: estudiante.value.activo !== false
    };

    console.log('Enviando datos:', datosParaEnviar);

    if (editando.value) {
      await axios.put(`${API_URL}/${estudiante.value.cedula}`, datosParaEnviar, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
    } else {
      await axios.post(API_URL, datosParaEnviar, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    resetForm();
    cargarEstudiantes();
    alert('Estudiante guardado exitosamente');

  } catch (error) {
    console.error('Error completo:', error);

    let mensajeError = 'Error al guardar estudiante';
    if (error.response?.data) {
      mensajeError += ': ' + error.response.data;
    }

    // Error específico por cédula duplicada
    if (error.response?.status === 400 && error.response.data?.includes('Duplicate')) {
      mensajeError = 'Cédula ya registrada en el sistema';
    }

    alert(mensajeError);
  }
}

/*
 * Función para cargar los datos de un estudiante en el formulario para edición
 * @function editarEstudiante
 * @param {Object} est - Objeto estudiante con los datos a editar
 */
const editarEstudiante = (est) => {
  estudiante.value = { ...est }
  editando.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

/*
 * Función para eliminar permanentemente un estudiante
 * @async
 * @function eliminarEstudiante
 * @param {string} cedula - Cédula del estudiante a eliminar
 * @description Solicita confirmación antes de eliminar y maneja la respuesta de la API
 */
const eliminarEstudiante = async (cedula) => {
  if (!confirm(`¿ELIMINAR PERMANENTEMENTE?\n\nCédula: ${cedula}\nEsta acción NO se puede deshacer.`)) return

  try {
    eliminandoCedulas.value.add(cedula)

    const response = await axios.delete(`${API_URL}/${cedula}`)
    console.log('Respuesta DELETE:', response.data)

    // Eliminar de la lista local
    estudiantes.value = estudiantes.value.filter(est => est.cedula !== cedula)

    alert('Estudiante eliminado permanentemente')

  } catch (error) {
    console.error('Error en delete:', error)

    let mensajeError = 'Error al eliminar'
    if (error.response?.status === 404) {
      mensajeError = 'El estudiante ya no existe'
      estudiantes.value = estudiantes.value.filter(est => est.cedula !== cedula)
    } else if (error.response?.data) {
      mensajeError += ': ' + error.response.data
    }

    alert(mensajeError)

  } finally {
    eliminandoCedulas.value.delete(cedula)
  }
}

/*
 * Función para cambiar el estado activo/inactivo de un estudiante
 * @async
 * @function toggleActivo
 * @param {string} cedula - Cédula del estudiante
 * @param {boolean} estado - Nuevo estado (true=activo, false=inactivo)
 */
const toggleActivo = async (cedula, estado) => {
  try {
    const endpoint = estado ? 'activar' : 'desactivar';
    await axios.put(`${API_URL}/${cedula}/${endpoint}`);

    // Actualizar localmente
    const index = estudiantes.value.findIndex(est => est.cedula === cedula);
    if (index !== -1) {
      estudiantes.value[index].activo = estado;
    }

  } catch (error) {
    console.error('Error:', error);
    cargarEstudiantes();
  }
}

/*
 * Función para restablecer el formulario a su estado inicial
 * @function resetForm
 */
const resetForm = () => {
  estudiante.value = {
    cedula: '',
    nombre: '',
    correo: '',
    edad: '',
    activo: true
  }
  editando.value = false
}
</script>

<template>
  <div class="container-fluid p-0 bg-light" style="min-height: 100vh;">
    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary shadow">
      <div class="container">
        <a class="navbar-brand fw-bold" href="#">
          <i class="bi bi-people-fill me-2"></i>Sistema de Gestión de Estudiantes
        </a>
        <div class="text-white">
          Instituto Superior Tecnológico Quito
        </div>
      </div>
    </nav>

    <!-- Contenido principal -->
    <div class="container mt-4">
      <div class="row">
        <!-- Columna izquierda: Formulario -->
        <div class="col-lg-4 mb-4">
          <div class="card shadow border-0">
            <div class="card-header bg-white border-0 pt-3">
              <h4 class="fw-bold text-primary mb-0">
                <i class="bi bi-person-plus me-2"></i>
                {{ editando ? 'Editar Estudiante' : 'Nuevo Estudiante' }}
              </h4>
            </div>
            <div class="card-body">
              <form @submit.prevent="guardarEstudiante">
                <div class="mb-3">
                  <label for="cedula" class="form-label fw-semibold">
                    <i class="bi bi-card-text me-1"></i>Cédula Ecuatoriana
                  </label>
                  <input type="text" class="form-control form-control-lg"
                         id="cedula"
                         v-model="estudiante.cedula"
                         :disabled="editando"
                         placeholder="Ej: 1723456789"
                         maxlength="10"
                         pattern="\d{10}"
                         required>
                  <div class="form-text">
                    Ingrese 10 dígitos de su cédula ecuatoriana
                  </div>
                </div>

                <div class="mb-3">
                  <label for="nombre" class="form-label fw-semibold">
                    <i class="bi bi-person-circle me-1"></i>Nombre Completo
                  </label>
                  <input type="text" class="form-control form-control-lg"
                         id="nombre" v-model="estudiante.nombre"
                         placeholder="Ej: Juan Pérez" required>
                </div>

                <div class="mb-3">
                  <label for="correo" class="form-label fw-semibold">
                    <i class="bi bi-envelope me-1"></i>Correo Electrónico
                  </label>
                  <input type="email" class="form-control form-control-lg"
                         id="correo" v-model="estudiante.correo"
                         placeholder="Ej: estudiante@itq.edu.ec" required>
                </div>

                <div class="mb-4">
                  <label for="edad" class="form-label fw-semibold">
                    <i class="bi bi-calendar3 me-1"></i>Edad
                  </label>
                  <input type="number" class="form-control form-control-lg"
                         id="edad" v-model="estudiante.edad"
                         placeholder="Ej: 22" min="16" max="60" required>
                </div>

                <div class="d-grid gap-2">
                  <button type="submit" class="btn btn-primary btn-lg">
                    <i class="bi" :class="editando ? 'bi-check-circle' : 'bi-save'"></i>
                    {{ editando ? 'Actualizar Estudiante' : 'Guardar Estudiante' }}
                  </button>

                  <button v-if="editando" type="button"
                          class="btn btn-outline-secondary btn-lg"
                          @click="resetForm">
                    <i class="bi bi-x-circle me-1"></i>Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- Columna derecha: Tabla -->
        <div class="col-lg-8">
          <div class="card shadow border-0">
            <div class="card-header bg-white border-0 pt-3">
              <div class="d-flex justify-content-between align-items-center">
                <h4 class="fw-bold text-primary mb-0">
                  <i class="bi bi-list-task me-2"></i>Lista de Estudiantes
                </h4>
                <span class="badge bg-primary rounded-pill">
                  {{ estudiantes.length }} registros
                </span>
              </div>
            </div>

            <div class="card-body p-0">
              <!-- Tabla responsive -->
              <div class="table-responsive">
                <table class="table table-hover mb-0">
                  <thead class="table-light">
                  <tr>
                    <th class="py-3 px-4">Cédula</th>
                    <th class="py-3 px-4">Nombre</th>
                    <th class="py-3 px-4">Correo</th>
                    <th class="py-3 px-4">Edad</th>
                    <th class="py-3 px-4 text-center">Estado</th>
                    <th class="py-3 px-4 text-center">Acciones</th>
                  </tr>
                  </thead>
                  <tbody>
                  <tr v-for="est in estudiantes" :key="est.cedula"
                      :class="{
                        'table-danger': eliminandoCedulas.has(est.cedula),
                        'eliminando': eliminandoCedulas.has(est.cedula)
                      }"
                      class="align-middle">
                    <td class="px-4 fw-semibold">{{ est.cedula }}</td>
                    <td class="px-4">{{ est.nombre }}</td>
                    <td class="px-4">
                      <a :href="'mailto:' + est.correo" class="text-decoration-none">
                        {{ est.correo }}
                      </a>
                    </td>
                    <td class="px-4">{{ est.edad }} años</td>

                    <td class="px-4 text-center">
                        <span class="badge"
                              :class="est.activo ? 'bg-success' : 'bg-secondary'">
                          {{ est.activo ? 'Activo' : 'Inactivo' }}
                        </span>
                    </td>

                    <td class="px-4">
                      <div class="d-flex justify-content-center gap-2">
                        <button class="btn btn-sm btn-outline-primary"
                                @click="editarEstudiante(est)"
                                title="Editar">
                          <i class="bi bi-pencil"></i>
                        </button>

                        <button class="btn btn-sm btn-outline-danger"
                                @click="eliminarEstudiante(est.cedula)"
                                :disabled="eliminandoCedulas.has(est.cedula)"
                                :title="eliminandoCedulas.has(est.cedula) ? 'Eliminando...' : 'Eliminar'">
                          <span v-if="eliminandoCedulas.has(est.cedula)">
                            <i class="bi bi-hourglass-split"></i>
                          </span>
                          <span v-else>
                            <i class="bi bi-trash"></i>
                          </span>
                        </button>

                        <button class="btn btn-sm"
                                :class="est.activo ? 'btn-warning' : 'btn-success'"
                                @click="est.activo ? toggleActivo(est.cedula, false) : toggleActivo(est.cedula, true)"
                                :title="est.activo ? 'Desactivar' : 'Activar'">
                          <i :class="est.activo ? 'bi-toggle-on' : 'bi-toggle-off'"></i>
                          {{ est.activo ? 'Desactivar' : 'Activar' }}
                        </button>
                      </div>
                    </td>
                  </tr>

                  <!-- Mensaje si no hay datos -->
                  <tr v-if="estudiantes.length === 0">
                    <td colspan="6" class="text-center py-5 text-muted">
                      <i class="bi bi-emoji-frown display-6 d-block mb-3"></i>
                      <h5>No hay estudiantes registrados</h5>
                      <p class="mb-0">Comienza agregando un nuevo estudiante</p>
                    </td>
                  </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Footer de la tabla -->
            <div class="card-footer bg-white border-0 py-3">
              <small class="text-muted">
                <i class="bi bi-info-circle me-1"></i>
                Sistema desarrollado con Vue 3 y Bootstrap 5
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer de la página -->
    <footer class="bg-dark text-white mt-5 py-4">
      <div class="container">
        <div class="row">
          <div class="col-md-6">
            <h5>Instituto Superior Tecnológico Quito</h5>
            <p class="mb-1">Antonio de Ulloa N28-30 y Diego de Atienza (Esq.)</p>
            <p class="mb-1">Teléfono: (+593) 96 356 1961</p>
            <p class="mb-0">Email: admisiones@itq.edu.ec</p>
          </div>
          <div class="col-md-6 text-md-end">
            <h5>Sistema de Gestión de Estudiantes</h5>
            <p>Backend: Jakarta EE | Frontend: Vue 3 | Base de datos: MySQL</p>
            <p class="mb-0">© 2025 - Kevin Suasnavas</p>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
@import 'bootstrap/dist/css/bootstrap.min.css';
@import 'bootstrap-icons/font/bootstrap-icons.css';

.container-fluid {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.card {
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  border-bottom: 2px solid #f0f0f0;
}

.table th {
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.85rem;
  letter-spacing: 0.5px;
}

.btn {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

footer {
  margin-top: auto;
}

/* Estilos para la tabla */
.table-hover tbody tr:hover {
  background-color: rgba(13, 110, 253, 0.05);
}

/* Estilos para filas siendo eliminadas */
.eliminando {
  opacity: 0.6;
  background-color: rgba(220, 53, 69, 0.1) !important;
  transition: all 0.3s ease;
}

/* Botón deshabilitado */
.btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

/* Responsive */
@media (max-width: 992px) {
  .card {
    margin-bottom: 20px;
  }
}
</style>