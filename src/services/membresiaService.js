import axios from 'axios';

const API_URL = 'http://localhost:8080/api/v1/membresias';

export const obtenerMembresias = async () => {
  try {
    const response = await axios.get(`${API_URL}/todas`);
    return response.data;
  } catch (error) {
    console.error("Error al obtener membresías:", error);
    throw error;
  }
};

export const crearMembresia = async (membresiaData) => {
  try {
    const response = await axios.post(API_URL, membresiaData);
    return response.data;
  } catch (error) {
    console.error("Error al crear membresía:", error);
    throw error;
  }
};

export const actualizarMembresia = async (id, membresiaData) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, membresiaData);
    return response.data;
  } catch (error) {
    console.error("Error al actualizar membresía:", error);
    throw error;
  }
};

export const eliminarMembresia = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error al eliminar membresía:", error);
    throw error;
  }
};