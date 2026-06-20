import { useState, useEffect } from 'react';
import { 
  obtenerTodosLosProgresos, 
  registrarProgreso, 
  actualizarProgreso, 
  eliminarProgreso, 
  obtenerEvolucionUsuario 
} from '../services/progresoService';
import { obtenerUsuarios } from '../services/usuarioService';

export default function Progresos() {
  const [progresos, setProgresos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [clienteSeleccionado, setClienteSeleccionado] = useState('');
  const [historialCliente, setHistorialCliente] = useState([]);

  const [formData, setFormData] = useState({
    idUsuario: '',
    fechaRegistro: new Date().toISOString().split('T')[0],
    peso: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (clienteSeleccionado) {
      cargarEvolucion(clienteSeleccionado);
    } else {
      setHistorialCliente([]);
    }
  }, [clienteSeleccionado]);

  const cargarDatos = async () => {
    try {
      const dataProgresos = await obtenerTodosLosProgresos();
      setProgresos(dataProgresos.sort((a, b) => new Date(b.fechaRegistro) - new Date(a.fechaRegistro)));
      const dataUsuarios = await obtenerUsuarios();
      setClientes(dataUsuarios.filter(u => u.rol === 'CLIENTE'));
    } catch (error) {
      console.error("Error cargando datos:", error);
    }
  };

  const cargarEvolucion = async (idUsuario) => {
    try {
      const data = await obtenerEvolucionUsuario(idUsuario);
      setHistorialCliente(data);
    } catch (error) {
      console.error("Error cargando evolución:", error);
    }
  };

  const abrirModal = (prog = null) => {
    if (prog) {
      setEditingId(prog.idProgreso);
      setFormData({ idUsuario: prog.idUsuario, fechaRegistro: prog.fechaRegistro, peso: prog.peso });
    } else {
      setEditingId(null);
      setFormData({ idUsuario: '', fechaRegistro: new Date().toISOString().split('T')[0], peso: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      idUsuario: parseInt(formData.idUsuario),
      fechaRegistro: formData.fechaRegistro,
      peso: parseFloat(formData.peso)
    };

    try {
      if (editingId) await actualizarProgreso(editingId, payload);
      else await registrarProgreso(payload);
      
      setIsModalOpen(false);
      cargarDatos();
      if (payload.idUsuario === parseInt(clienteSeleccionado)) cargarEvolucion(payload.idUsuario);
    } catch (error) { alert("Error al guardar."); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar este registro?")) {
      try {
        await eliminarProgreso(id);
        cargarDatos();
        if (clienteSeleccionado) cargarEvolucion(clienteSeleccionado);
      } catch (error) { alert("Error al eliminar."); }
    }
  };

  const pesoInicial = historialCliente.length > 0 ? historialCliente[0].peso : 0;
  const pesoActual = historialCliente.length > 0 ? historialCliente[historialCliente.length - 1].peso : 0;
  const diferencia = (pesoActual - pesoInicial).toFixed(1);

  return (
    <div className="w-full flex flex-col xl:flex-row gap-6">
      <div className="flex-1">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-yellow-500">Control de Progreso</h2>
          <button onClick={() => abrirModal()} className="bg-yellow-500 text-black px-4 py-2 rounded-lg font-bold hover:bg-yellow-400">
            Registrar Pesaje
          </button>
        </div>

        <div className="bg-neutral-800 rounded-xl border border-neutral-700 overflow-hidden shadow-lg">
          <table className="w-full text-left text-sm text-neutral-300">
            <thead className="bg-neutral-900 text-neutral-400 uppercase">
              <tr><th className="px-6 py-4">Fecha</th><th className="px-6 py-4">Socio</th><th className="px-6 py-4">Peso</th><th className="px-6 py-4 text-right">Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-neutral-700">
              {progresos.map(prog => (
                <tr key={prog.idProgreso} className="hover:bg-neutral-700/40">
                  <td className="px-6 py-4">{prog.fechaRegistro}</td>
                  <td className="px-6 py-4">{prog.nombreCliente}</td>
                  <td className="px-6 py-4 font-mono text-yellow-500">{prog.peso} kg</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => abrirModal(prog)} className="text-yellow-500 mr-3">Editar</button>
                    <button onClick={() => handleDelete(prog.idProgreso)} className="text-red-500">Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Panel de Resumen (Sin cambios en lógica) */}
      <div className="w-full xl:w-[400px] bg-neutral-900 border border-neutral-800 rounded-xl p-6">
        <h3 className="text-xl font-bold text-white mb-6">Resumen de Avance</h3>
        <select value={clienteSeleccionado} onChange={(e) => setClienteSeleccionado(e.target.value)} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 mb-6">
          <option value="">-- Seleccionar Socio --</option>
          {clientes.map(c => <option key={c.idUsuario} value={c.idUsuario}>{c.nombres} {c.apellidos}</option>)}
        </select>
        {clienteSeleccionado && historialCliente.length > 0 && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-neutral-800 p-4 rounded-lg text-center"><p className="text-xs text-neutral-400">Inicio</p><p className="text-xl font-bold text-white">{pesoInicial} kg</p></div>
              <div className="bg-neutral-800 p-4 rounded-lg text-center border border-yellow-500/30"><p className="text-xs text-yellow-500">Actual</p><p className="text-xl font-bold text-yellow-500">{pesoActual} kg</p></div>
            </div>
            <div className={`p-4 rounded-lg text-center border ${diferencia <= 0 ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
              <p className="text-sm text-white">Avance Total</p>
              <p className={`text-2xl font-bold ${diferencia <= 0 ? 'text-green-400' : 'text-red-400'}`}>{diferencia > 0 ? '+' : ''}{diferencia} kg</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}