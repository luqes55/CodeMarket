# 🏪 Vitrina Comercial

**Plataforma web para la promoción y visibilidad de los negocios de Santa Fe de Antioquia, Colombia.**

Vitrina Comercial es una plataforma digital que busca conectar a la comunidad con los establecimientos comerciales de Santa Fe de Antioquia, facilitando la consulta de negocios, productos, servicios, promociones y publicaciones en un mismo espacio.

El proyecto integra tecnologías modernas de desarrollo web para ofrecer una aplicación organizada, escalable y preparada para incorporar nuevas funcionalidades.

## 🌐 Enlaces del proyecto

- **Sitio web publicado:** [Acceder a Vitrina Comercial](https://marketstafe.onrender.com/)


## 🎯 Objetivo del proyecto

Desarrollar una plataforma web que permita a los comerciantes fortalecer su presencia digital y a los usuarios descubrir los negocios, productos y servicios disponibles en Santa Fe de Antioquia.

La aplicación busca centralizar información comercial y facilitar la interacción entre los establecimientos y sus potenciales clientes mediante herramientas digitales de consulta, publicación y administración.

## ✨ Funcionalidades principales

- **Gestión de usuarios:** autenticación y administración de perfiles.
- **Gestión de comercios:** registro, consulta y actualización de la información de los establecimientos.
- **Productos y servicios:** organización y visualización de los elementos ofrecidos por cada negocio.
- **Categorías comerciales:** clasificación de establecimientos según su actividad.
- **Publicaciones:** creación y consulta de contenido publicado por usuarios y comercios.
- **Promociones y eventos:** publicación de contenido promocional y eventos, con soporte para fechas de finalización de promociones.
- **Exploración de contenido:** consulta de negocios y publicaciones disponibles en la plataforma.
- **Gestión de imágenes:** integración con un servicio externo para almacenar y administrar imágenes.
- **Panel administrativo:** herramientas para la gestión de usuarios, comercios, productos y categorías, según los permisos establecidos.

## 🛠️ Tecnologías utilizadas

| Tecnología | Aplicación |
|---|---|
| Next.js | Desarrollo del frontend web |
| React | Construcción de interfaces de usuario |
| TypeScript | Tipado estático y mantenimiento del código |
| Tailwind CSS | Estilos y diseño de la interfaz |
| NestJS | Desarrollo del backend y la API REST |
| Node.js | Entorno de ejecución del backend |
| MongoDB | Base de datos documental |
| Mongoose | Modelado y acceso a los datos |
| Clerk | Autenticación y gestión de sesiones |
| Cloudinary | Gestión y almacenamiento de imágenes |
| Swagger | Documentación y exploración de la API |

## 🏗️ Arquitectura del sistema

El proyecto utiliza una arquitectura cliente-servidor organizada por capas y un backend modular.

- **Frontend (`stafe-front`):** presenta la interfaz de usuario, gestiona la navegación y consume los servicios de la API.
- **Backend (`stafe-back`):** implementa la lógica de negocio, procesa las solicitudes HTTP y administra el acceso a los datos.
- **Base de datos:** MongoDB almacena la información de usuarios, comercios, categorías, publicaciones y demás entidades definidas en el sistema.
- **Servicios externos:** Clerk gestiona la autenticación y Cloudinary proporciona funcionalidades para la gestión de imágenes.

### Flujo general

1. El usuario accede a la aplicación web.
2. El frontend realiza solicitudes a la API REST.
3. El backend procesa las solicitudes y valida los permisos correspondientes.
4. Los servicios del backend consultan o actualizan la información almacenada en MongoDB.
5. La respuesta se devuelve al frontend para mostrar los resultados al usuario.

## 📁 Estructura del proyecto

El desarrollo está organizado en dos aplicaciones principales:

```text
Vitrina-Comercial/
├── stafe-front/       # Aplicación web con Next.js
│   ├── app/           # Rutas y páginas (estructura conceptual)
│   ├── public/        # Recursos estáticos
│   └── package.json
│
├── stafe-back/        # API y lógica de negocio con NestJS
│   ├── src/           # Código fuente del backend
│   ├── package.json
│   └── ...
│
└── README.md          # Documentación del proyecto
```

*Nota: la estructura interna es ilustrativa. Los directorios exactos deben corresponder a los existentes en el repositorio.*

## ⚙️ Requisitos previos

Para ejecutar el proyecto en un entorno local se requiere:

- Node.js en una versión compatible con las dependencias del proyecto.
- npm.
- Acceso a una base de datos MongoDB local o MongoDB Atlas.
- Credenciales de Clerk para configurar la autenticación.
- Credenciales de Cloudinary para probar la carga de imágenes.
- Variables de entorno configuradas para el frontend y el backend.

## 🚀 Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
cd NOMBRE_DEL_REPOSITORIO
```

Reemplaza `URL_DEL_REPOSITORIO` por la dirección real del repositorio y `NOMBRE_DEL_REPOSITORIO` por el nombre de la carpeta creada.

### 2. Configurar el backend

```bash
cd stafe-back
npm install
```

Configura las variables de entorno requeridas por el backend, incluyendo la conexión a MongoDB y las credenciales necesarias para los servicios externos.

Para iniciar el servidor en modo desarrollo, utiliza el script definido en el `package.json` del backend. Si existe el script habitual de NestJS, puedes ejecutar:

```bash
npm run start:dev
```

El backend utiliza el puerto `3001` como valor predeterminado cuando no se define `PORT`, según la configuración desarrollada.

### 3. Configurar el frontend

En otra terminal:

```bash
cd stafe-front
npm install
```

Configura las variables de entorno requeridas por Next.js y Clerk. La variable `NEXT_PUBLIC_API_URL` debe apuntar a la URL base de la API; para el entorno local se ha utilizado:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

Para iniciar el frontend, ejecuta el script de desarrollo definido en su `package.json`. Si está configurado el script habitual de Next.js:

```bash
npm run dev
```

Abre la dirección local que indique Next.js en la terminal.

> Los comandos y las variables deben contrastarse con los archivos de configuración actuales de cada aplicación antes de utilizar esta guía como procedimiento definitivo.

## 📚 Documentación de la API

El backend integra Swagger para consultar los endpoints disponibles, sus parámetros, respuestas y requisitos de autenticación.

Con el backend ejecutándose localmente, la documentación se encuentra en:

**http://localhost:3001/docs**

La URL puede variar según el puerto y el entorno de despliegue configurados.

## 🔐 Seguridad y configuración

Para ejecutar el proyecto de forma segura, se recomienda:

- Configurar las credenciales mediante variables de entorno.
- No publicar archivos `.env` ni secretos de servicios externos.
- Utilizar claves de desarrollo y producción en sus respectivos entornos.
- Validar la autenticación y los permisos desde el backend.
- Restringir las operaciones administrativas a usuarios autorizados.
- Configurar los orígenes permitidos mediante CORS.
- Mantener actualizadas las dependencias del proyecto.

## 🔮 Posibles mejoras futuras

La arquitectura permite considerar futuras ampliaciones, entre ellas:

- Optimización de la búsqueda y los filtros comerciales.
- Mejoras en la experiencia de navegación móvil.
- Implementación de una aplicación web progresiva (PWA).
- Ampliación de las herramientas de promoción para los comerciantes.
- Integración de nuevas funcionalidades de comunicación entre negocios y clientes.
- Mejoras en las pruebas automatizadas, el monitoreo y el rendimiento.

Estas mejoras representan posibilidades de evolución y no necesariamente funcionalidades implementadas en la versión actual.

## 👨‍💻 Estado del proyecto

Proyecto desarrollado como una solución digital orientada a la promoción comercial y comunitaria de Santa Fe de Antioquia.

El repositorio contiene el código fuente de las aplicaciones que conforman la plataforma. El sitio publicado permite acceder a la versión desplegada del sistema, de acuerdo con las funcionalidades habilitadas en ese entorno.


**Vitrina Comercial**  
*Impulsando la visibilidad digital del comercio local de Santa Fe de Antioquia, Colombia.*
