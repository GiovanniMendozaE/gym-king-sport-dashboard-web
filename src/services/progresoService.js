import axios from 'axios';
const API_URL = 'http://localhost:8080/api/v1/progresos';

export const obtenerTodosLosProgresos = async () => (await axios.get(`${API_URL}/todos`)).data;
export const obtenerEvolucionUsuario = async (idUsuario) => (await axios.get(`${API_URL}/usuario/${idUsuario}`)).data;
export const registrarProgreso = async (data) => await axios.post(API_URL, data);
export const actualizarProgreso = async (id, data) => await axios.put(`${API_URL}/${id}`, data);
export const eliminarProgreso = async (id) => await axios.delete(`${API_URL}/${id}`);