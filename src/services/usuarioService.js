import axios from 'axios';

const API_URL = 'http://localhost:8080/api/v1/usuarios';

// 1. Obtener lista (GET)
export const obtenerUsuarios = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    throw error;
  }
};

// 2. Crear usuario (POST)
export const crearUsuario = async (usuarioData) => {
  try {
    const response = await axios.post(`${API_URL}/registro`, usuarioData);
    return response.data;
  } catch (error) {
    console.error("Error al crear usuario:", error);
    throw error;
  }
};

// 3. Actualizar usuario (PUT)
export const actualizarUsuario = async (idUsuario, usuarioData) => {
  try {
    const response = await axios.put(`${API_URL}/${idUsuario}`, usuarioData);
    return response.data;
  } catch (error) {
    console.error("Error al actualizar usuario:", error);
    throw error;
  }
};

// 4. Eliminar usuario (DELETE)
export const eliminarUsuario = async (idUsuario) => {
  try {
    const response = await axios.delete(`${API_URL}/${idUsuario}`);
    return response.data; // Devuelve vacío (204 No Content) según tu backend
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    throw error;
  }
};
// 5. Iniciar Sesión (POST)
export const loginUsuario = async (credenciales) => {
  try {
    const response = await axios.post(`${API_URL}/login`, credenciales);
    return response.data; // Aquí tu backend debería devolvernos el LoginResponseDTO
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    throw error;
  }
};