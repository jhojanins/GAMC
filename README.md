# EmergentesBigData
## Sistema de tratamiento de datos en tiempo real

Este proyecto implementa una arquitectura robusta para la ingesta, procesamiento, almacenamiento y visualización de datos masivos en tiempo real. El sistema está diseñado para monitorear variables ambientales y estructurales (Calidad del aire, Ruido, Datos de subsuelo) permitiendo la toma de decisiones basada en datos.

El backend ha sido desarrollado utilizando **Python** de alto rendimiento, exponiendo una API RESTful a través de **FastAPI** ejecutada sobre **Uvicorn**, garantizando baja latencia y alta concurrencia.

### Tecnologías Clave

El ecosistema tecnológico del proyecto integra servicios modernos en la nube para asegurar escalabilidad y disponibilidad:

- **FastAPI**: Framework web moderno y rápido para construir APIs con Python 3.8+.
- **Supabase**: Utilizado como backend-as-a-service (BaaS) para gestionar la base de datos relacional y autenticación, proporcionando una capa de datos segura y escalable.
- **Firebase**: Implementado para servicios de sincronización en tiempo real y notificaciones, complementando la persistencia de datos.
- **Python**: Lenguaje núcleo para la lógica de procesamiento de datos y simulación de escenarios.

---

## Requisitos previos

Antes de comenzar la instalación, asegúrese de contar con las siguientes herramientas en su entorno:

- [Python 3.8 o superior](https://www.python.org/downloads/)
- `pip` (gestor de paquetes de Python)
- Git (sistema de control de versiones)

---

## Configuración del entorno (Windows)

Siga estos pasos para configurar el entorno de desarrollo local:

1. **Crear el entorno virtual**
   Es recomendable aislar las dependencias del proyecto.
   ```bash
   python -m venv venv
   ```

2. **Activar el entorno virtual**
   ```bash
   .\venv\Scripts\activate
   ```

3. **Instalar las dependencias**
   Instale todas las librerías necesarias listadas en `requirements.txt`.
   ```bash
   pip install -r requirements.txt
   ```

   *(Opcional) Si instala una nueva librería durante el desarrollo, recuerde actualizar el archivo de dependencias:*
   ```bash
   pip freeze > requirements.txt
   ```

---

## Ejecución del sistema

Una vez configurado el entorno, dispone de dos métodos para iniciar la aplicación:

### Opción 1: Ejecución directa
Ejecute el script principal del sistema si desea iniciar los procesos de simulación o scripts standalone.
```bash
python main.py
```

### Opción 2: Servidor API (FastAPI)
Para levantar el servidor web y exponer los endpoints de la API, utilice Uvicorn en modo de recarga automática (ideal para desarrollo).

```bash
uvicorn app.main:app --reload
```

Una vez iniciado, el servicio estará disponible en:
- **API Root**: http://127.0.0.1:8000
- **Documentación Interactiva (Swagger UI)**: http://127.0.0.1:8000/docs
- **Documentación Alternativa (Redoc)**: http://127.0.0.1:8000/redoc
