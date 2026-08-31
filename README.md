King Sport Dashboard

Panel administrativo web desarrollado para la gestión de un gimnasio. El sistema permite administrar la información de usuarios, membresías y rutinas desde una interfaz web.

Descripción

King Sport Dashboard forma parte de un sistema de gestión para gimnasios. El panel está desarrollado con React y permite centralizar diferentes procesos administrativos mediante una interfaz sencilla y organizada.

El proyecto se comunica con un backend mediante una API REST para consultar y gestionar la información del sistema.

Funcionalidades
Inicio de sesión y control de acceso.
Gestión de usuarios.
Gestión de membresías.
Gestión de rutinas de entrenamiento.
Consulta y administración de información mediante el panel web.
Navegación entre las diferentes secciones del sistema.
Comunicación con el backend mediante API REST.
Tecnologías utilizadas
React
Vite
JavaScript
React Router
Axios
Tailwind CSS
Lucide React
Recharts
ESLint
Requisitos

Para ejecutar el proyecto se necesita tener instalado:

Node.js
npm

También es necesario contar con el backend del sistema configurado y ejecutándose para utilizar las funcionalidades que dependen de la API.

Instalación

Clonar el repositorio:

git clone https://github.com/GiovanniMendozaE/gym-king-sport-dashboard-web.git

Ingresar a la carpeta del proyecto:

cd gym-king-sport-dashboard-web

Instalar las dependencias:

npm install
Ejecución

Para iniciar el proyecto en modo desarrollo:

npm run dev

Luego abrir en el navegador la dirección indicada por Vite, normalmente:

http://localhost:5173
Compilación

Para generar una versión de producción:

npm run build

Para visualizar la compilación:

npm run preview
Estructura general
src/
├── components/
├── pages/
├── services/
├── hooks/
├── assets/
├── App.jsx
├── main.jsx
└── index.css

La estructura puede variar según la organización actual del proyecto.

Proyecto relacionado

Este dashboard utiliza el backend desarrollado para el sistema King Sport:

https://github.com/GiovanniMendozaE/backend-kingsport-mobile-web
