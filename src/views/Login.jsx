import { useState } from 'react';
import { loginUsuario } from '../services/usuarioService';

export default function Login({ onLoginExitoso }) {
  const [credenciales, setCredenciales] = useState({ correo: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setCredenciales({ ...credenciales, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      // Llamamos a tu API de Spring Boot
      const data = await loginUsuario(credenciales);
      
      // Guardamos la sesión en el navegador para que no se cierre al recargar la página
      localStorage.setItem('gymUser', JSON.stringify(data));
      
      // Avisamos a la App principal que el login fue exitoso
      onLoginExitoso(data);
    } catch (err) {
      setError('Credenciales incorrectas. Verifica tu correo y contraseña.');
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-[0_0_40px_rgba(234,179,8,0.15)] w-full max-w-md p-8 flex flex-col items-center">
        
        {/* Logo */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-black text-yellow-500 tracking-wider italic mb-1">GYM KING</h1>
          <p className="text-sm text-neutral-400 font-light tracking-[0.3em]">SPORT</p>
        </div>

        <h2 className="text-white text-xl font-bold mb-6 self-start">Iniciar Sesión</h2>

        {/* Mensaje de Error */}
        {error && (
          <div className="w-full bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-1">Correo Electrónico</label>
            <input 
              type="email" name="correo" required
              value={credenciales.correo} onChange={handleChange}
              className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-yellow-500 transition-colors"
              placeholder="admin@gymking.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-1">Contraseña</label>
            <input 
              type="password" name="password" required
              value={credenciales.password} onChange={handleChange}
              className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-yellow-500 transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-lg rounded-lg px-4 py-3 mt-4 transition-colors uppercase tracking-wide"
          >
            Ingresar al Sistema
          </button>
        </form>
        
      </div>
    </div>
  );
}