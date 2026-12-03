# Panel local MLOps y chat

Desde la raíz del repositorio:

```powershell
.\.venv\Scripts\python.exe -m scripts.mlops_dashboard
```

Abrir **http://127.0.0.1:8090**. `--port 8091` permite elegir otro puerto.
Detener con Ctrl+C. El HTML necesita este servidor para leer reportes y conectar
el chat. El panel usa la biblioteca estándar de Python; no carga modelos ni MLflow.

El panel lee publicaciones `MONITORING_REAL` completas en
`reports/monitoring/monthly`, la configuración aprobada `configs/champion.yaml`
y comparaciones reales completas en `reports/retraining/comparisons`.
No inventa métricas si faltan archivos. Cada ejecución se conserva en el selector;
la selección inicial corresponde al último período disponible (con desempate por
identificador de ejecución, no por fecha de publicación).

El gráfico muestra MAE desde cero, por ejecución. Calidad, cobertura, RMSE,
MedAE, P90 y PSI corresponden al período seleccionado. La comparación del gate
es un experimento independiente y conserva su ruta fuente. Si el gate no incluye
una razón global de MAE incumplida, se muestra la decisión sin inferir valores.

Los reportes son **replay histórico**, no telemetría actual. El estado actual se
consulta por separado en `http://127.0.0.1:8080/health` y `/model-info` al abrir
el panel o pulsar Actualizar. No se calcula disponibilidad, latencia ni tasas de
error a partir de estas dos consultas. El champion configurado no certifica el
alias actual del Registry ni el modelo servido.

## Conectar el modelo con endpoint y API key

Editar `.env` en la raíz del repositorio (está excluido de Git):

```dotenv
FOUNDRY_ENDPOINT=https://mi-recurso.openai.azure.com
FOUNDRY_API_KEY=pegar_la_clave_aqui
FOUNDRY_MODEL=nombre-exacto-del-despliegue
```

Usar el endpoint y la clave del recurso que aloja el modelo. `FOUNDRY_MODEL`
es el nombre del despliegue, que puede diferir del nombre comercial del modelo.
La conexión consulta directamente el modelo mediante **Chat Completions**;
no utiliza la configuración de un agente existente.

Se admiten el endpoint raíz (`https://<recurso>.openai.azure.com` o
`https://<recurso>.services.ai.azure.com`), la base terminada en `/openai/v1`,
o la URL completa de `/chat/completions`. En este último caso se conserva
el parámetro `api-version` si lo incluye. Un endpoint `/openai/v1/responses`
se adapta a `/openai/v1/chat/completions` en el mismo recurso. La base raíz se convierte a
`/openai/v1/chat/completions`. Otros protocolos de modelos necesitan otro adaptador.

Reiniciar el servidor después de cambiar `.env`:

```powershell
.\.venv\Scripts\python.exe -m scripts.mlops_dashboard
```

No requiere instalar paquetes, ejecutar `az login` ni crear otro entorno.
El servidor carga exclusivamente estas tres variables al arrancar. Las variables
ya definidas en PowerShell tienen prioridad. El archivo admite comentarios de
línea, valores entre comillas y caracteres como `=` o `#` en la clave; no evalúa
comandos ni expande variables. Evitar comentarios al final de una línea de valor.
La clave permanece en el servidor, se envía como encabezado `api-key` por HTTPS
y no aparece en el HTML, la API del panel ni los registros. No se siguen
redirecciones del proveedor. Nunca pegar secretos en `.env.example`.

El navegador envía únicamente el historial de la conversación actual
(hasta cinco intercambios anteriores). El servidor agrega un resumen de métricas,
fuentes y estado actual del servicio. Esa información se envía a Foundry al pulsar
Enviar. No se envían pesos, filas individuales de viajes ni secretos.
Al recargar la página se pierde el historial. El panel no crea conversaciones
persistentes en el proveedor. El tratamiento de las solicitudes depende de las
políticas del recurso de Azure.

El adaptador no adjunta herramientas externas para esta consulta y solicita
respuestas basadas en evidencia. No existe endpoint de promoción o entrenamiento.
La respuesta se presenta como texto para evitar ejecutar contenido generado.
Las rutas del sistema no se sirven al navegador: solo tres archivos estáticos y
las rutas API explícitas. El servidor escucha exclusivamente en loopback y valida
Host y Origin. Está pensado para uso local individual, no para exposición pública.

Referencia del mecanismo de conexión:
[Microsoft Learn: API Chat Completions](https://learn.microsoft.com/en-us/azure/foundry/openai/latest).

Las pruebas simulan las respuestas del proveedor y verifican la carga de `.env`,
las URLs, el encabezado de autenticación y la protección de secretos ante errores.
La conexión real requiere completar tus credenciales y enviar una consulta.

Verificación de esta extensión:

```powershell
.\.venv\Scripts\python.exe -m pytest tests/unit/test_dashboard.py -q --basetemp=.cache/dashboard-tests-nueva
node --check dashboard/app.js
```
