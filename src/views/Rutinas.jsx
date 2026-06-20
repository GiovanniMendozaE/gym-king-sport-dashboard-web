import { useState, useEffect } from 'react';
import { 
  obtenerRutinas, crearRutina, actualizarRutina, eliminarRutina,
  obtenerEjerciciosPorRutina, agregarEjercicio, actualizarEjercicio, eliminarEjercicio 
} from '../services/rutinaService';
import { obtenerUsuarios } from '../services/usuarioService';

export default function Rutinas() {
  const [rutinas, setRutinas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [ejercicios, setEjercicios] = useState([]);
  
  const [isRutinaModalOpen, setIsRutinaModalOpen] = useState(false);
  const [isEjercicioModalOpen, setIsEjercicioModalOpen] = useState(false);
  
  const [rutinaSeleccionada, setRutinaSeleccionada] = useState(null);

  // Estados para CRUD
  const [editingRutinaId, setEditingRutinaId] = useState(null);
  const [editingEjercicioId, setEditingEjercicioId] = useState(null);

  const [rutinaForm, setRutinaForm] = useState({ idUsuario: '', nombreRutina: '' });
  const [ejercicioForm, setEjercicioForm] = useState({ nombreEjercicio: '', series: '', repeticiones: '' });

  useEffect(() => {
    cargarIniciales();
  }, []);

  const cargarIniciales = async () => {
    try {
      const dataRutinas = await obtenerRutinas();
      setRutinas(dataRutinas);
      const dataUsuarios = await obtenerUsuarios();
      setClientes(dataUsuarios.filter(u => u.rol === 'CLIENTE'));
    } catch (error) {
      console.error("Error cargando datos:", error);
    }
  };

  const cargarEjercicios = async (idRutina) => {
    try {
      const dataEjercicios = await obtenerEjerciciosPorRutina(idRutina);
      setEjercicios(dataEjercicios);
    } catch (error) {
      console.error("Error cargando ejercicios:", error);
    }
  };

  const handleSelectRutina = (rutina) => {
    setRutinaSeleccionada(rutina);
    cargarEjercicios(rutina.idRutina);
  };

  // --- MÉTODOS PARA RUTINAS ---
  const abrirModalRutinaNuevo = () => {
    setEditingRutinaId(null);
    setRutinaForm({ idUsuario: '', nombreRutina: '' });
    setIsRutinaModalOpen(true);
  };

  const abrirModalRutinaEditar = (rut, e) => {
    e.stopPropagation(); // Evita que se dispare el click de la fila
    setEditingRutinaId(rut.idRutina);
    setRutinaForm({ idUsuario: rut.idUsuario, nombreRutina: rut.nombreRutina });
    setIsRutinaModalOpen(true);
  };

  const handleRutinaSubmit = async (e) => {
    e.preventDefault();
    const payload = { idUsuario: parseInt(rutinaForm.idUsuario), nombreRutina: rutinaForm.nombreRutina };
    try {
      if (editingRutinaId) {
        await actualizarRutina(editingRutinaId, payload);
        alert("Rutina actualizada con éxito");
      } else {
        await crearRutina(payload);
        alert("Rutina creada con éxito");
      }
      setIsRutinaModalOpen(false);
      cargarIniciales();
    } catch (error) { alert("Error al guardar la rutina."); }
  };

  const handleEliminarRutina = async (idRutina, e) => {
    e.stopPropagation();
    if (window.confirm("¿Seguro que deseas eliminar esta rutina? Se borrarán sus ejercicios también.")) {
      try {
        await eliminarRutina(idRutina);
        if (rutinaSeleccionada?.idRutina === idRutina) setRutinaSeleccionada(null);
        cargarIniciales();
      } catch (error) { alert("Error al eliminar"); }
    }
  };

  // --- MÉTODOS PARA EJERCICIOS ---
  const abrirModalEjercicioNuevo = () => {
    setEditingEjercicioId(null);
    setEjercicioForm({ nombreEjercicio: '', series: '', repeticiones: '' });
    setIsEjercicioModalOpen(true);
  };

  const abrirModalEjercicioEditar = (ej) => {
    setEditingEjercicioId(ej.idEjercicio);
    setEjercicioForm({ nombreEjercicio: ej.nombreEjercicio, series: ej.series, repeticiones: ej.repeticiones });
    setIsEjercicioModalOpen(true);
  };

  const handleEjercicioSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      idRutina: rutinaSeleccionada.idRutina,
      nombreEjercicio: ejercicioForm.nombreEjercicio,
      series: parseInt(ejercicioForm.series),
      repeticiones: parseInt(ejercicioForm.repeticiones)
    };
    try {
      if (editingEjercicioId) {
        await actualizarEjercicio(editingEjercicioId, payload);
        alert("Ejercicio actualizado");
      } else {
        await agregarEjercicio(payload);
        alert("Ejercicio añadido");
      }
      setIsEjercicioModalOpen(false);
      cargarEjercicios(rutinaSeleccionada.idRutina);
    } catch (error) { alert("Error al guardar el ejercicio."); }
  };

  const handleEliminarEjercicio = async (idEjercicio) => {
    if (window.confirm("¿Seguro que deseas quitar este ejercicio?")) {
      try {
        await eliminarEjercicio(idEjercicio);
        cargarEjercicios(rutinaSeleccionada.idRutina);
      } catch (error) { alert("Error al eliminar"); }
    }
  };

  return (
    <div className="w-full flex flex-col lg:flex-row gap-6">
      
      {/* Panel Izquierdo: Lista de Rutinas */}
      <div className="flex-1">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-yellow-500">Asignación de Rutinas</h2>
          <button onClick={abrirModalRutinaNuevo} className="bg-yellow-500 text-black px-4 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors">
            Nueva Rutina
          </button>
        </div>

        <div className="bg-neutral-800 rounded-xl border border-neutral-700 overflow-hidden shadow-lg">
          <table className="w-full text-left text-sm text-neutral-300">
            <thead className="bg-neutral-900 text-neutral-400 uppercase font-medium">
              <tr>
                <th className="px-6 py-4">Socio / Cliente</th>
                <th className="px-6 py-4">Nombre de Rutina</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-700">
              {rutinas.length === 0 ? (
                <tr><td colSpan="3" className="text-center py-6 text-neutral-500">No hay rutinas asignadas...</td></tr>
              ) : (
                rutinas.map((rut) => (
                  <tr 
                    key={rut.idRutina} 
                    onClick={() => handleSelectRutina(rut)}
                    className={`cursor-pointer transition-colors ${rutinaSeleccionada?.idRutina === rut.idRutina ? 'bg-yellow-500/10 border-l-4 border-l-yellow-500' : 'hover:bg-neutral-700/40'}`}
                  >
                    <td className="px-6 py-4 font-bold text-white">{rut.nombreCliente}</td>
                    <td className="px-6 py-4 text-yellow-500 font-medium">{rut.nombreRutina}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={(e) => abrirModalRutinaEditar(rut, e)} className="text-yellow-500 hover:text-yellow-400 font-medium mr-3 transition-colors">Editar</button>
                      <button onClick={(e) => handleEliminarRutina(rut.idRutina, e)} className="text-red-500 hover:text-red-400 font-medium transition-colors">Eliminar</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Panel Derecho: Detalle de Ejercicios */}
      <div className="w-full lg:w-96 bg-neutral-900 border border-neutral-800 rounded-xl p-6 flex flex-col min-h-[400px]">
        {rutinaSeleccionada ? (
          <>
            <div className="flex justify-between items-start mb-4 border-b border-neutral-800 pb-4">
              <div>
                <h3 className="text-xl font-bold text-white">{rutinaSeleccionada.nombreRutina}</h3>
                <p className="text-xs text-neutral-400">Ejercicios de {rutinaSeleccionada.nombreCliente}</p>
              </div>
              <button onClick={abrirModalEjercicioNuevo} className="bg-neutral-800 hover:bg-neutral-700 text-yellow-500 border border-neutral-700 text-xs font-bold p-2 rounded-lg transition-colors">
                + Añadir
              </button>
            </div>

            <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[500px] pr-1">
              {ejercicios.length === 0 ? (
                <div className="text-center text-neutral-500 py-12 text-sm">Esta rutina no tiene ejercicios.</div>
              ) : (
                ejercicios.map((ej) => (
                  <div key={ej.idEjercicio} className="bg-neutral-800 border border-neutral-700 rounded-lg p-4 shadow-sm group">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-bold text-white text-sm uppercase tracking-wide">{ej.nombreEjercicio}</h4>
                      <div className="text-right">
                        <span className="text-yellow-500 font-mono font-bold text-base">{ej.series}</span>
                        <span className="text-neutral-500 text-xs mx-1">x</span>
                        <span className="text-white font-mono font-bold text-base">{ej.repeticiones}</span>
                      </div>
                    </div>
                    {/* Botones de acción del ejercicio (aparecen al pasar el mouse) */}
                    <div className="flex justify-end gap-3 mt-2 border-t border-neutral-700/50 pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => abrirModalEjercicioEditar(ej)} className="text-xs font-bold text-yellow-500 hover:text-yellow-400">Editar</button>
                      <button onClick={() => handleEliminarEjercicio(ej.idEjercicio)} className="text-xs font-bold text-red-500 hover:text-red-400">Eliminar</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-neutral-500 p-6">
            <svg className="w-12 h-12 mb-3 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 012 2v0a2 2 0 01-2 2H9a2 2 0 01-2-2v0a2 2 0 012-2zm3 4h.01M9 16h5m-5-4h5"></path></svg>
            <p className="text-sm">Selecciona una rutina de la tabla para gestionar sus series y ejercicios.</p>
          </div>
        )}
      </div>

      {/* MODAL RUTINA */}
      {isRutinaModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-yellow-500 mb-4">{editingRutinaId ? 'Editar Rutina' : 'Nueva Rutina Principal'}</h3>
            <form onSubmit={handleRutinaSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Cliente</label>
                <select required value={rutinaForm.idUsuario} onChange={(e) => setRutinaForm({ ...rutinaForm, idUsuario: e.target.value })} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500">
                  <option value="" disabled>-- Seleccione un socio --</option>
                  {clientes.map(c => <option key={c.idUsuario} value={c.idUsuario}>{c.nombres} {c.apellidos}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Nombre del Plan</label>
                <input required type="text" value={rutinaForm.nombreRutina} onChange={(e) => setRutinaForm({ ...rutinaForm, nombreRutina: e.target.value })} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500" />
              </div>
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setIsRutinaModalOpen(false)} className="flex-1 bg-neutral-800 text-white border border-neutral-600 rounded-lg py-2">Cancelar</button>
                <button type="submit" className="flex-1 bg-yellow-500 text-black font-bold rounded-lg py-2">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EJERCICIO */}
      {isEjercicioModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-yellow-500 mb-4">{editingEjercicioId ? 'Editar Ejercicio' : 'Añadir Ejercicio'}</h3>
            <form onSubmit={handleEjercicioSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Nombre de Ejercicio</label>
                <input required type="text" value={ejercicioForm.nombreEjercicio} onChange={(e) => setEjercicioForm({ ...ejercicioForm, nombreEjercicio: e.target.value })} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Series</label>
                  <input required type="number" min="1" value={ejercicioForm.series} onChange={(e) => setEjercicioForm({ ...ejercicioForm, series: e.target.value })} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Repeticiones</label>
                  <input required type="number" min="1" value={ejercicioForm.repeticiones} onChange={(e) => setEjercicioForm({ ...ejercicioForm, repeticiones: e.target.value })} className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-yellow-500" />
                </div>
              </div>
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setIsEjercicioModalOpen(false)} className="flex-1 bg-neutral-800 text-white border border-neutral-600 rounded-lg py-2">Cancelar</button>
                <button type="submit" className="flex-1 bg-yellow-500 text-black font-bold rounded-lg py-2">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}