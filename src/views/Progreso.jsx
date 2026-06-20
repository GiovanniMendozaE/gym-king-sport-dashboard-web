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
      
      {/* PANEL IZQUIERDO: TABLA */}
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

      {/* PANEL DERECHO: RESUMEN DE AVANCE */}
      <div className="w-full xl:w-[400px] bg-neutral-900 border border-neutral-800 rounded-xl p-6 h-fit">
        <h3 className="text-xl font-bold text-white mb-6">Resumen de Avance</h3>
        <select value={clienteSeleccionado} onChange={(e) => setClienteSeleccionado(e.target.value)} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 mb-6">
          <option value="">-- Seleccionar Socio --</option>
          {clientes.map(c => <option key={c.idUsuario} value={c.idUsuario}>{c.nombres} {c.apellidos}</option>)}
        </select>
        
        {clienteSeleccionado ? (
          historialCliente.length > 0 ? (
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
          ) : (
            <div className="text-center text-neutral-500 border border-neutral-700 border-dashed p-6 rounded-lg">
              <p>Este socio aún no tiene registros.</p>
            </div>
          )
        ) : null}
      </div>

      {/* MODAL DE FORMULARIO (ESTO ERA LO QUE FALTABA) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-yellow-500 mb-4">{editingId ? 'Editar Pesaje' : 'Nuevo Registro de Peso'}</h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Cliente</label>
                <select required value={formData.idUsuario} onChange={(e) => setFormData({ ...formData, idUsuario: e.target.value })} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500">
                  <option value="" disabled>-- Seleccione un socio --</option>
                  {clientes.map(c => <option key={c.idUsuario} value={c.idUsuario}>{c.nombres} {c.apellidos}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Fecha</label>
                  <input required type="date" value={formData.fechaRegistro} onChange={(e) => setFormData({ ...formData, fechaRegistro: e.target.value })} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Peso (Kg)</label>
                  <input required type="number" step="0.1" min="1" placeholder="Ej: 75.5" value={formData.peso} onChange={(e) => setFormData({ ...formData, peso: e.target.value })} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500" />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-600 rounded-lg py-2 font-medium transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-lg py-2 transition-colors">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}