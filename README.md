# GlobalTalent ATS (Modular MVC)

Sistema Integral de Reclutamiento (Single Page Application) construido con JavaScript Vanilla moderno, siguiendo una arquitectura MVC estricta y modular.

## Características

*   **Gestión de Candidatos**: Registro completo con datos de contacto, experiencia y expectativas.
*   **Perfiles de Puesto**: Definición de cargos con habilidades ponderadas (Pesos 1-5).
*   **Entrevistas**: Agendamiento y seguimiento de entrevistas.
*   **Evaluaciones Técnicas**: Sistema de puntuación ponderada con lógica de "Snapshot" (guarda el estado de las skills al momento de evaluar).
*   **Dashboard & Analytics**: KPIs en tiempo real, gráficos de estado y radar de skills.
*   **Persistencia**: Datos guardados localmente (`localStorage`) con opción de Backup/Restore (JSON).

## Estructura del Proyecto

```
/
├── css/
│   └── style.css          # Estilos personalizados
├── js/
│   ├── model/
│   │   └── Model.js       # Lógica de datos y negocio
│   ├── view/
│   │   └── View.js        # Renderizado y manipulación del DOM
│   ├── controller/
│   │   └── Controller.js  # Orquestación de eventos
│   └── app.js             # Punto de entrada (ES Module)
└── index.html             # Shell de la aplicación
```

## Requisitos de Ejecución

Debido al uso de **Módulos de ES6 (`import`/`export`)**, este proyecto **requiere un servidor HTTP local** para funcionar. Los navegadores bloquean los módulos si se abren directamente desde el sistema de archivos (`file://`) por políticas de seguridad (CORS).

### Cómo ejecutar:

1.  **Opción A: Python (Recomendado)**
    Si tienes Python instalado, abre una terminal en la carpeta del proyecto y ejecuta:
    ```bash
    python -m http.server 8000
    ```
    Luego abre `http://localhost:8000` en tu navegador.

2.  **Opción B: VS Code Live Server**
    Si usas Visual Studio Code, instala la extensión "Live Server", haz clic derecho en `index.html` y selecciona "Open with Live Server".

3.  **Opción C: Node.js (http-server)**
    ```bash
    npx http-server .
    ```
