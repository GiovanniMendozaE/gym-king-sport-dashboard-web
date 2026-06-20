import { useState, useEffect } from 'react';
import { obtenerMembresias, crearMembresia, actualizarMembresia, eliminarMembresia } from '../services/membresiaService';
import { obtenerUsuarios } from '../services/usuarioService';

export default function Membresias() {
  const [membresias, setMembresias] = useState([]);
  const [clientes, setClientes] = useState([]); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    idUsuario: '', 
    tipoPlan: 'MENSUAL',
    fechaInicio: '',
    fechaFin: '',
    estado: 'ACTIVA',
    precio: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const dataMem = await obtenerMembresias();
      setMembresias(dataMem);

      const dataUsu = await obtenerUsuarios();
      setClientes(dataUsu.filter(u => u.rol === 'CLIENTE'));
    } catch (error) {
      console.error("Error cargando datos", error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const abrirModalParaNuevo = () => {
    const hoy = new Date().toISOString().split('T')[0];
    setEditingId(null);
    setFormData({ idUsuario: '', tipoPlan: 'MENSUAL', fechaInicio: hoy, fechaFin: '', estado: 'ACTIVA', precio: '' });
    setIsModalOpen(true);
  };

  const abrirModalParaEditar = (mem) => {
    // Buscamos al cliente por su DNI para obtener su ID y seleccionarlo en el combo box
    const clienteEncontrado = clientes.find(c => c.dni === mem.dniCliente);
    
    setEditingId(mem.idMembresia);
    setFormData({
      idUsuario: clienteEncontrado ? clienteEncontrado.idUsuario : '',
      tipoPlan: mem.tipoPlan,
      fechaInicio: mem.fechaInicio,
      fechaFin: mem.fechaFin,
      estado: mem.estado,
      precio: mem.precio
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const idUsuarioSelec = parseInt(formData.idUsuario);

    // --- REGLA DE NEGOCIO: Validar que no tenga membresía activa ---
    // 1. Buscamos el DNI del cliente que acabamos de seleccionar en el combo box
    const clienteSeleccionado = clientes.find(c => c.idUsuario === idUsuarioSelec);

    if (clienteSeleccionado) {
      // 2. Verificamos si en la tabla ya existe una membresía ACTIVA con ese DNI
      const tieneMembresiaActiva = membresias.some(mem => 
        mem.dniCliente === clienteSeleccionado.dni && 
        mem.estado === 'ACTIVA' && 
        mem.idMembresia !== editingId // Excluimos la que estamos editando actualmente para que nos deje modificarla
      );

      // 3. Si tiene una activa, y estamos intentando guardar otra como ACTIVA, bloqueamos
      if (tieneMembresiaActiva && formData.estado === 'ACTIVA') {
        alert(`Operación denegada: El cliente ${clienteSeleccionado.nombres} ya tiene una membresía ACTIVA en este momento.`);
        return; // El "return" detiene la función aquí mismo y evita que se envíe al backend
      }
    }
    // ---------------------------------------------------------------

    const payload = {
      idUsuario: idUsuarioSelec,
      tipoPlan: formData.tipoPlan,
      fechaInicio: formData.fechaInicio,
      fechaFin: formData.fechaFin,
      estado: formData.estado,
      precio: parseFloat(formData.precio) 
    };

    try {
      if (editingId) {
        await actualizarMembresia(editingId, payload);
        alert("Membresía actualizada con éxito");
      } else {
        await crearMembresia(payload);
        alert("Membresía registrada con éxito");
      }
      setIsModalOpen(false);
      cargarDatos(); 
    } catch (error) {
      alert("Hubo un error al guardar la membresía. Revisa la consola.");
      console.error(error);
    }
  };

  const handleDelete = async (idMembresia) => {
    const confirmar = window.confirm("¿Seguro que deseas eliminar esta membresía?");
    if (confirmar) {
      try {
        await eliminarMembresia(idMembresia);
        alert("Membresía eliminada");
        cargarDatos();
      } catch (error) {
        alert("Error al eliminar la membresía.");
      }
    }
  };

  return (
    <div className="w-full relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-yellow-500">Gestión de Membresías</h2>
        <button 
          onClick={abrirModalParaNuevo}
          className="bg-yellow-500 text-black px-4 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          Nueva Membresía
        </button>
      </div>

      <div className="bg-neutral-800 rounded-xl border border-neutral-700 overflow-hidden shadow-lg overflow-x-auto">
        <table className="w-full text-left text-sm text-neutral-300 min-w-max">
          <thead className="bg-neutral-900 text-neutral-400 uppercase font-medium">
            <tr>
              <th className="px-6 py-4">Cliente</th>
              <th className="px-6 py-4">Plan</th>
              <th className="px-6 py-4">Inicio / Fin</th>
              <th className="px-6 py-4">Precio</th>
              <th className="px-6 py-4">Estado</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-700">
            {membresias.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-6 text-neutral-500">No hay membresías registradas...</td></tr>
            ) : (
              membresias.map((mem) => (
                <tr key={mem.idMembresia} className="hover:bg-neutral-700/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-white">{mem.nombreCliente}</div>
                    <div className="text-xs text-neutral-400 font-mono">DNI: {mem.dniCliente}</div>
                  </td>
                  <td className="px-6 py-4 text-yellow-500 font-medium">{mem.tipoPlan}</td>
                  <td className="px-6 py-4">
                    <div className="text-white">{mem.fechaInicio}</div>
                    <div className="text-neutral-500">{mem.fechaFin}</div>
                  </td>
                  <td className="px-6 py-4 text-white font-mono">S/ {mem.precio}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      mem.estado === 'ACTIVA' || mem.estado === 'ACTIVO' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                    }`}>
                      {mem.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {/* Aquí está el botón de Editar ya integrado */}
                    <button 
                      onClick={() => abrirModalParaEditar(mem)} 
                      className="text-yellow-500 hover:text-yellow-400 font-medium mr-4 transition-colors"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => handleDelete(mem.idMembresia)}
                      className="text-red-500 hover:text-red-400 font-medium transition-colors"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl w-full max-w-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              {/* El título cambia según si estamos creando o editando */}
              <h3 className="text-xl font-bold text-yellow-500">
                {editingId ? 'Editar Membresía' : 'Registrar Membresía'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Cliente</label>
                <select 
                  required name="idUsuario" value={formData.idUsuario} onChange={handleChange} 
                  className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors"
                >
                  <option value="" disabled>-- Seleccione un cliente --</option>
                  {clientes.map(cli => (
                    <option key={cli.idUsuario} value={cli.idUsuario}>
                      {cli.nombres} {cli.apellidos} - DNI: {cli.dni}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Tipo de Plan</label>
                  <select 
                    name="tipoPlan" value={formData.tipoPlan} onChange={handleChange} 
                    className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors"
                  >
                    <option value="MENSUAL">Mensual</option>
                    <option value="TRIMESTRAL">Trimestral</option>
                    <option value="SEMESTRAL">Semestral</option>
                    <option value="ANUAL">Anual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Precio (S/)</label>
                  <input 
                    required type="number" step="0.01" min="0" name="precio" value={formData.precio} onChange={handleChange} 
                    className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors"
                    placeholder="Ej: 100.00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Fecha Inicio</label>
                  <input 
                    required type="date" name="fechaInicio" value={formData.fechaInicio} onChange={handleChange} 
                    className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Fecha Fin</label>
                  <input 
                    required type="date" name="fechaFin" value={formData.fechaFin} onChange={handleChange} 
                    className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Estado</label>
                  <select 
                    name="estado" value={formData.estado} onChange={handleChange} 
                    className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors"
                  >
                    <option value="ACTIVA">ACTIVA</option>
                    <option value="VENCIDA">VENCIDA</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-600 rounded-lg px-4 py-2 font-medium transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg px-4 py-2 font-bold transition-colors">
                  {editingId ? 'Actualizar Membresía' : 'Guardar Membresía'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}