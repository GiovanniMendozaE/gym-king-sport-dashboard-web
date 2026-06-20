import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Usuarios from './views/Usuarios';
import Membresias from './views/Membresias';
import Rutinas from './views/Rutinas';
import Progreso from './views/Progreso';
import Login from './views/Login';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loggedUser = localStorage.getItem('gymUser');
    if (loggedUser) {
      setUser(JSON.parse(loggedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('gymUser');
    setUser(null);
  };

  // 1. SI NO HAY USUARIO, MOSTRAMOS EL LOGIN (Pantalla completa)
  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<Login onLoginExitoso={setUser} />} />
      </Routes>
    );
  }

  // 2. SI EL USUARIO EXISTE PERO NO ES ADMIN, LE DENEGAMOS EL ACCESO
  if (user.rol !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-neutral-900 flex flex-col items-center justify-center p-4">
        <div className="bg-black border border-red-500/30 rounded-2xl p-8 max-w-md w-full text-center shadow-[0_0_30px_rgba(239,68,68,0.15)]">
          
          <svg className="w-20 h-20 text-red-500 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
          
          <h2 className="text-2xl font-bold text-white mb-2">Acceso Restringido</h2>
          
          <p className="text-neutral-400 mb-8">
            Hola, {user.nombres}. Tu cuenta es de tipo CLIENTE. Este panel es de uso exclusivo para el personal administrativo de Gym King Sport.
          </p>
          
          <button 
            onClick={handleLogout} 
            className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-lg transition-colors uppercase tracking-wide"
          >
            Cerrar Sesión y Volver
          </button>
          
        </div>
      </div>
    );
  }

  // 3. SI ES ADMIN, MOSTRAMOS EL DASHBOARD NORMALMENTE
  return (
    <div className="flex min-h-screen bg-neutral-900 font-sans text-white">
      
      {/* Menú Lateral (Recibe la función para cerrar sesión) */}
      <Sidebar onLogout={handleLogout} />

      <main className="flex-1 flex flex-col h-screen">
        
        {/* Barra Superior Dinámica */}
        <header className="bg-black border-b border-neutral-800 px-8 py-5 flex justify-between items-center shrink-0">
          <h1 className="text-2xl font-bold text-yellow-500">Panel de Control</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-neutral-300 font-medium">
              Admin: {user.nombres || 'Usuario'}
            </span>
            <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center text-black font-extrabold shadow-[0_0_10px_rgba(234,179,8,0.5)] uppercase">
              {user.nombres ? user.nombres.charAt(0) : 'U'}
            </div>
          </div>
        </header>

        {/* Contenedor de Vistas */}
        <div className="p-8 flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/usuarios" replace />} />
            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/membresias" element={<Membresias />} />
            <Route path="/rutinas" element={<Rutinas />} />
            <Route path="/progreso" element={<Progreso />} />
          </Routes>
        </div>

      </main>
    </div>
  );
}

export default App;