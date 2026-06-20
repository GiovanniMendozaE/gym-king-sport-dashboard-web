import { useState, useEffect } from 'react';
import { obtenerUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario } from '../services/usuarioService';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    dni: '', nombres: '', apellidos: '', correo: '', password: '', telefono: ''
  });

  useEffect(() => {
    cargarLista();
  }, []);

  const cargarLista = async () => {
    try {
      const data = await obtenerUsuarios();
      setUsuarios(data);
    } catch (error) {
      alert("No se pudo conectar con el servidor backend.");
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const abrirModalParaNuevo = () => {
    setEditingId(null);
    setFormData({ dni: '', nombres: '', apellidos: '', correo: '', password: '', telefono: '' });
    setIsModalOpen(true);
  };

  const abrirModalParaEditar = (user) => {
    setEditingId(user.idUsuario);
    setFormData({
      dni: user.dni,
      nombres: user.nombres,
      apellidos: user.apellidos,
      correo: user.correo,
      password: '',
      telefono: user.telefono || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await actualizarUsuario(editingId, formData);
        alert("Usuario actualizado con éxito");
      } else {
        await crearUsuario(formData);
        alert("Usuario registrado con éxito");
      }
      setIsModalOpen(false);
      cargarLista();
    } catch (error) {
      alert("Hubo un error al guardar el usuario. Revisa la consola.");
    }
  };

  const handleDelete = async (idUsuario) => {
    const confirmar = window.confirm("¿Estás seguro de que deseas eliminar este usuario?");
    if (confirmar) {
      try {
        await eliminarUsuario(idUsuario);
        alert("Usuario eliminado correctamente");
        cargarLista();
      } catch (error) {
        alert("Error al eliminar el usuario. Revisa la consola.");
      }
    }
  };

  // FILTRO: Filtramos la lista para quedarnos SOLO con los que tienen rol 'CLIENTE'
  const clientes = usuarios.filter(user => user.rol === 'CLIENTE');

  return (
    <div className="w-full relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-yellow-500">Gestión de Usuarios</h2>
        <button 
          onClick={abrirModalParaNuevo}
          className="bg-yellow-500 text-black px-4 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          Nuevo Usuario
        </button>
      </div>

      <div className="bg-neutral-800 rounded-xl border border-neutral-700 overflow-hidden shadow-lg overflow-x-auto">
        <table className="w-full text-left text-sm text-neutral-300 min-w-max">
          <thead className="bg-neutral-900 text-neutral-400 uppercase font-medium">
            <tr>
              <th className="px-6 py-4">DNI</th>
              <th className="px-6 py-4">Cliente</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Teléfono</th>
              <th className="px-6 py-4">Rol</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-700">
            {/* Usamos la variable 'clientes' en lugar de 'usuarios' */}
            {clientes.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-6 text-neutral-500">No hay clientes registrados o cargando...</td></tr>
            ) : (
              clientes.map((user) => (
                <tr key={user.idUsuario} className="hover:bg-neutral-700/50 transition-colors">
                  <td className="px-6 py-4 text-white font-mono">{user.dni}</td>
                  <td className="px-6 py-4 font-medium text-white">{user.nombres} {user.apellidos}</td>
                  <td className="px-6 py-4">{user.correo}</td>
                  <td className="px-6 py-4">{user.telefono}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400">
                      {user.rol}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => abrirModalParaEditar(user)} 
                      className="text-yellow-500 hover:text-yellow-400 font-medium mr-4 transition-colors"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => handleDelete(user.idUsuario)} 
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

      {/* MODAL DEL FORMULARIO */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl w-full max-w-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-yellow-500">
                {editingId ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Nombres</label>
                  <input required type="text" name="nombres" value={formData.nombres} onChange={handleChange} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Apellidos</label>
                  <input required type="text" name="apellidos" value={formData.apellidos} onChange={handleChange} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">DNI (8 dígitos)</label>
                  <input required type="text" name="dni" maxLength="8" minLength="8" value={formData.dni} onChange={handleChange} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Teléfono</label>
                  <input type="text" name="telefono" value={formData.telefono} onChange={handleChange} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Correo Electrónico</label>
                  <input required type="email" name="correo" value={formData.correo} onChange={handleChange} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Contraseña</label>
                  <input 
                    type="password" name="password" minLength="6" value={formData.password} onChange={handleChange} 
                    className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500 transition-colors" 
                    placeholder={editingId ? "Dejar en blanco para mantener actual" : ""}
                    required={!editingId}
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-600 rounded-lg px-4 py-2 font-medium transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg px-4 py-2 font-bold transition-colors">
                  {editingId ? 'Actualizar Usuario' : 'Guardar Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}