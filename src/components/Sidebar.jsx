import { NavLink } from 'react-router-dom';

export default function Sidebar({ onLogout }) {
  // Clase base para todos los botones del menú
  const linkClass = ({ isActive }) => 
    `p-3 rounded-lg border-l-4 font-medium transition-colors flex items-center gap-3 ` +
    (isActive 
      ? 'bg-neutral-900 border-yellow-500 text-yellow-500' 
      : 'border-transparent text-neutral-300 hover:bg-neutral-900 hover:border-yellow-500 hover:text-yellow-500');

  return (
    <aside className="w-64 bg-black text-white min-h-screen p-5 flex flex-col border-r border-neutral-800">
      {/* Título y Logo */}
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-black text-yellow-500 tracking-wider italic">GYM KING</h2>
        <p className="text-sm text-neutral-400 font-light tracking-widest">SPORT</p>
      </div>

      {/* Navegación Dinámica */}
      <nav className="flex flex-col gap-3 flex-1">
        <NavLink to="/usuarios" className={linkClass}>
          Usuarios
        </NavLink>
        <NavLink to="/membresias" className={linkClass}>
          Membresías
        </NavLink>
        <NavLink to="/rutinas" className={linkClass}>
          Rutinas
        </NavLink>
        <NavLink to="/progreso" className={linkClass}>
          Progreso
        </NavLink>
      </nav>

      {/* Botón de Cerrar Sesión */}
      <div className="mt-auto">
        <button 
          onClick={onLogout} 
          className="w-full p-3 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg transition-colors font-bold uppercase tracking-wide"
        >
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}