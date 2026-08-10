import axios from 'axios';

const API_URL = 'http://localhost:8080/api/v1/rutinas';

// 1. Listar todas las rutinas (Para la tabla principal)
export const obtenerRutinas = async () => {
  try {
    const response = await axios.get(`${API_URL}/todas`);
    return response.data;
  } catch (error) {
    console.error("Error al obtener todas las rutinas:", error);
    throw error;
  }
};

// 2. Crear una nueva rutina principal (ACTUALIZADO PARA IMÁGENES)
export const crearRutina = async (formData) => {
  try {
    const response = await axios.post(API_URL, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error al crear la rutina:", error);
    throw error;
  }
};

// 3. Obtener los ejercicios específicos de una rutina
export const obtenerEjerciciosPorRutina = async (idRutina) => {
  try {
    const response = await axios.get(`${API_URL}/${idRutina}/ejercicios`);
    return response.data;
  } catch (error) {
    console.error("Error al obtener ejercicios de la rutina:", error);
    throw error;
  }
};

// 4. Agregar un ejercicio a una rutina existente
export const agregarEjercicio = async (ejercicioData) => {
  try {
    const response = await axios.post(`${API_URL}/ejercicios`, ejercicioData);
    return response.data;
  } catch (error) {
    console.error("Error al agregar el ejercicio:", error);
    throw error;
  }
};

// Actualizar Rutina (ACTUALIZADO PARA IMÁGENES)
export const actualizarRutina = async (id, formData) => {
  const response = await axios.put(`${API_URL}/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

// Eliminar Rutina
export const eliminarRutina = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};

// Actualizar y Eliminar Ejercicio
export const actualizarEjercicio = async (id, ejercicioData) => {
  const response = await axios.put(`${API_URL}/ejercicios/${id}`, ejercicioData);
  return response.data;
};

export const eliminarEjercicio = async (id) => {
  const response = await axios.delete(`${API_URL}/ejercicios/${id}`);
  return response.data;
};