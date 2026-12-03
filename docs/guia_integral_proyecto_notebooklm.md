# NYC Yellow Taxi MLOps: guía integral para NotebookLM

**Documento de contexto autónomo para estudio, explicación y análisis académico.**

- Proyecto: plataforma MLOps para predicción de duración de viajes de NYC Yellow Taxi.
- Institución: Universidad CENFOTEC, Maestría, curso Tópicos Especiales en Analítica de Datos.
- Equipo indicado en `intent.md`: Bernal Rojas, Jorge Garnier y Jorge Bermúdez.
- Fecha de esta síntesis: 3 de diciembre de 2026.
- Base: código, configuraciones y reportes del repositorio, más las verificaciones de la extensión del panel realizadas durante esta sesión de trabajo.
- Destino: cargar este archivo como fuente de texto en Google NotebookLM.

## 1. Cómo interpretar este documento

Esta guía reúne el contexto necesario para comprender el proyecto sin abrir todos los archivos originales. Las rutas al final permiten rastrear las afirmaciones, pero NotebookLM no debe suponer que puede acceder a archivos locales o a documentos enlazados que no se hayan cargado como fuentes.

Se distinguen cuatro clases de contenido:

1. **Concepto:** explicación de una metodología o herramienta.
2. **Implementación:** comportamiento presente en código o configuración.
3. **Evidencia:** resultado registrado de una ejecución concreta.
4. **Interpretación o propuesta:** conclusión razonada o trabajo futuro; no es un resultado ya demostrado.

Los documentos originales contienen estados históricos: por ejemplo, una sección inicial puede decir que MLflow estaba pendiente y una entrega posterior documentar su implementación. Para conocer el cierre original deben priorizarse `README.md`, `reports/final/completion.md` y los reportes finales de cada tarea. Las extensiones posteriores del panel y del chat se explican por separado aquí.

**Precauciones para cualquier resumen generado a partir de esta fuente:** no inventar métricas; no confundir pruebas sintéticas con experimentos científicos reales; no afirmar que CI reentrena modelos; no presentar el replay de 2025 como telemetría de un servicio desplegado en 2025; no afirmar que el challenger v5 fue promovido; no interpretar una revisión técnica como una revisión humana ya realizada.

## 2. Resumen ejecutivo

El proyecto estima cuántos minutos durará un viaje de taxi amarillo de Nueva York utilizando información disponible al abordar. La predicción es un problema de **regresión supervisada**: la salida es una cantidad numérica continua y se aprende a partir de viajes históricos con duración observada.

Su alcance incluye mucho más que entrenar un modelo: ingesta de datos, controles de calidad, construcción de características, separación temporal, evaluación, registro de experimentos y versiones, publicación mediante API, contenedores, integración continua, monitoreo, reentrenamiento condicionado, comparación de candidatos y mecanismos de recuperación.

La solución original opera localmente con Python, MLflow, FastAPI y Docker Compose. El modelo aprobado es **LightGBM v4**. Se entrenó un **LightGBM v5** con datos más recientes; aunque su MAE fue ligeramente menor, la mejora no alcanzó el mínimo aprobado y el gate lo rechazó. Mantener el champion anterior fue una decisión correcta conforme al contrato del experimento.

Después del cierre original se añadió un panel HTML de monitoreo y un chat que consulta un modelo desplegado en Microsoft Foundry/Azure OpenAI mediante endpoint y API key. Ese modelo generativo explica la evidencia del proyecto; el predictor de duración sigue siendo LightGBM.

La idea central es: **un modelo útil necesita un sistema capaz de comprobar qué datos usó, cómo se evaluó, qué versión está sirviendo y bajo qué reglas puede cambiarse.**

## 3. Problema, usuarios y alcance

### 3.1 Pregunta de negocio y momento de predicción

La pregunta es: «Al comenzar este viaje, ¿cuánto tiempo se estima que durará?». El instante de predicción define qué información puede utilizarse. Tener una columna en un archivo histórico no significa que esa columna esté disponible cuando se hace una predicción real.

Los usuarios previstos son el equipo académico, el consumidor de la API y el operador que revisa versiones, calidad y decisiones del ciclo de vida. No se documenta una validación comercial con pasajeros u operadores reales de taxis.

### 3.2 Qué incluye y qué no incluye

Incluye una demostración local, modular, reproducible y auditable. No incluye un producto comercial de movilidad, navegación, optimización de rutas, tarifas, tráfico en tiempo real, alta disponibilidad distribuida ni un SLA de producción.

No se incorporaron Kubernetes, Kafka, Airflow o Terraform al núcleo. La restricción respondió al objetivo de mantener una solución defendible y operable con los recursos locales. El uso posterior de un modelo en Azure para el chat no convierte el pipeline de entrenamiento ni el serving de LightGBM en una plataforma cloud.

## 4. Ingeniería de software asistida con IA

### 4.1 Qué significa en este proyecto

El desarrollo se apoyó en un agente de programación, Codex, para trabajar sobre requisitos, documentación, implementación, pruebas, diagnósticos y verificaciones. Los documentos rectores incluyen instrucciones explícitas para el agente: leer el contexto, avanzar por tareas, no inventar métricas, informar lo ejecutado y conservar la revisión humana en decisiones importantes.

La IA ayuda a producir y revisar artefactos; no sustituye la responsabilidad del equipo sobre las hipótesis, las políticas de calidad, el alcance ni la promoción de modelos.

No se dispone en este documento de una medición experimental del ahorro de tiempo, productividad, porcentaje de código generado o reducción de defectos atribuible a la IA. Esas ventajas potenciales no deben presentarse como resultados cuantificados del proyecto.

### 4.2 Reparto de responsabilidades

| Participante | Responsabilidad dentro del enfoque observado |
|---|---|
| Equipo humano | Define objetivo, restricciones, prioridades y criterios de aceptación; decide excepciones y selección de champion. |
| Agente de desarrollo | Ayuda a concretar contratos, implementar cambios, ejecutar verificaciones y explicar resultados. |
| Pruebas y verificadores | Comprueban comportamientos observables y detectan desviaciones respecto de los contratos. |
| Git, configuraciones y reportes | Conservan cambios, decisiones y evidencia para revisión posterior. |

El chat del panel es una incorporación distinta del agente de desarrollo. Su función es explicar métricas y decisiones, no modificar el repositorio ni operar promociones.

## 5. SDD: desarrollo guiado por especificaciones

### 5.1 Definición usada aquí

En esta guía, **SDD significa Spec-Driven Development**: desarrollar a partir de especificaciones explícitas que delimitan comportamientos, interfaces, restricciones y aceptación. No se usa SDD como sinónimo de un único «Software Design Document».

La especificación sirve de contrato entre intención, implementación, pruebas y revisión. En trabajo asistido con IA resulta especialmente útil porque reduce la ambigüedad del encargo y ofrece criterios verificables para evaluar lo que el agente produce.

### 5.2 Cómo aparece en el repositorio

| Artefacto | Pregunta que responde | Función |
|---|---|---|
| `intent.md` | ¿Por qué existe el proyecto y qué valor debe aportar? | Objetivo, usuarios, alcance y límites. |
| `spec.md` | ¿Qué debe hacer y bajo qué contratos? | Requisitos, datos, API, evaluación y restricciones. |
| `plan.md` | ¿Cómo se construye en incrementos revisables? | Tareas T01–T38, dependencias, entregables y aceptación. |
| `docs/decisions.md` | ¿Qué se decidió y qué seguía pendiente? | Registro de decisiones y riesgos. |
| `docs/adr/0001-arquitectura-local.md` | ¿Por qué se eligió esta arquitectura? | Justificación de ejecución local. |
| `configs/` | ¿Con qué reglas opera el software? | Contratos ejecutables, umbrales e identidades aprobadas. |
| `tests/` y `reports/` | ¿Qué comportamiento se comprobó y con qué evidencia? | Verificación técnica y trazabilidad. |

### 5.3 Decisiones que concretaron la especificación

Las decisiones D-01 a D-08 tratan períodos de evaluación, recursos, herramientas, calidad, drift/promoción, contrato API, MLflow y Definition of Done. No son simples notas: condicionan qué puede ejecutarse y cómo interpretar resultados.

Ejemplo de trazabilidad SDD:

```text
Intención: predecir al inicio del viaje
  → Especificación: excluir variables posteriores
  → Diseño: whitelist de features y contexto separado de etiquetas
  → Código: módulos src/features y validación de solicitudes
  → Pruebas: rechazo de destino, dropoff, distancia y cargos en inferencia
  → Evidencia: reportes de features, serving y evaluación
```

Otro ejemplo es el gate del challenger: el requisito de mejora mínima del 2 % se estableció antes de comparar el candidato; el resultado de 0,737317 % produjo rechazo en lugar de una relajación posterior del requisito.

### 5.4 Desarrollo incremental y gates

La construcción se organizó en seis bloques de trabajo:

| Bloque | Tareas | Resultado principal |
|---|---|---|
| Arquitectura y entorno | T01–T05 | Contratos, repositorio, entorno y perfilado inicial. |
| Ingesta y calidad | T06–T11 | Descarga, manifiestos, validación e integración. |
| Features y modelado | T12–T19 | Etiquetas, particiones, modelos, evaluación, MLflow y champion. |
| Serving y contenedores | T20–T25 | API, carga controlada, Docker y Compose. |
| CI y observabilidad | T26–T31 | Verificación automática y monitoreo retrospectivo. |
| Reentrenamiento y cierre | T32–T38 | Triggers, challenger, gate, rollback, workflow y reproducción. |

Los gates G0–G6 establecen condiciones de avance. Una tarea no se considera demostrada solo porque exista código. Se distingue autorización, implementación, prueba técnica y revisión humana.

**Conclusión metodológica:** hay evidencia clara de un enfoque guiado por especificaciones, aunque algunos documentos conservan fotografías históricas que requieren lectura contextual. La documentación de estado también necesita mantenimiento.

## 6. TDD y estrategia de pruebas

### 6.1 Qué es TDD

**TDD significa Test-Driven Development.** Su ciclo estricto es:

1. **Red:** escribir una prueba del comportamiento requerido y observar que falla por la razón esperada.
2. **Green:** implementar lo mínimo para que pase.
3. **Refactor:** mejorar la estructura conservando las pruebas aprobadas.

Tener muchas pruebas o ejecutar Pytest después de programar no demuestra por sí solo que se aplicó TDD estricto.

### 6.2 Qué se puede afirmar de este proyecto

El repositorio demuestra una estrategia amplia de pruebas y aceptación por tarea, con fixtures, pruebas negativas, integración, API, serialización y auditorías. Esto es compatible con prácticas de TDD y proporciona ejemplos concretos para enseñarlo.

**Límite de evidencia:** la documentación examinada no permite reconstruir el orden Red–Green–Refactor de cada funcionalidad. La formulación rigurosa es «desarrollo incremental guiado por contratos y apoyado por pruebas automatizadas», sin certificar TDD estricto en todo el código.

### 6.3 Niveles de verificación implementados

| Nivel | Qué comprueba | Ejemplo del proyecto |
|---|---|---|
| Unitario | Reglas o componentes acotados. | Validación de esquema, PSI, particiones o política de promoción. |
| Integración | Colaboración entre módulos y artefactos. | Descarga simulada → manifiesto → validación → features. |
| Contrato HTTP | Entradas, salidas y errores de la API. | Rechazo de campos extra y respuestas 422/503. |
| Serialización y carga | Consistencia al guardar y recuperar modelos. | Pipeline y modelo con predicciones equivalentes. |
| Smoke | Funcionamiento mínimo de un servicio real. | Arranque, salud, predicción o indisponibilidad controlada. |
| Operación reversible | Cambios y recuperación del ciclo de vida. | Promoción sintética, rollback y compensación tras fallo HTTP. |
| Auditoría científica | Cálculos, poblaciones e identidades del experimento. | Recalcular errores y cuantiles sobre todas las filas elegibles. |
| Reproducción | Ejecución desde un entorno y paquete controlados. | Wheel, export, manifiesto, caché y entorno limpio. |

### 6.4 Ejemplos para explicar TDD usando el sistema

**Ejemplo didáctico de anti-leakage:** especificar que `dropoff_datetime` no es una entrada permitida; crear una prueba que la rechace; implementar la whitelist; refactorizar la validación sin permitir ese campo. El comportamiento existe en el proyecto; la secuencia exacta descrita es una explicación del método, no una transcripción comprobada del historial.

**Ejemplo didáctico de ingesta idempotente:** comprobar que ejecutar dos veces el mismo lote no vuelve a descargar ni sobrescribe datos diferentes. La implementación y sus pruebas conservan estados como `SKIPPED` y conflictos explícitos.

**Ejemplo de fallo útil documentado:** una prueba con Parquet ilegible detectó un archivo abierto que impedía limpiar el temporal en Windows. La corrección aseguró el cierre del stream. El fallo quedó registrado; no se presentó el primer intento como exitoso.

### 6.5 Fixtures y resultados de pruebas

Las fixtures sintéticas son datos pequeños, controlados y diseñados para cubrir bordes: nulos, zonas inválidas, errores HTTP, horas ambiguas, fallos de publicación o modelos constantes. Permiten pruebas rápidas sin descargar datos masivos ni modificar el Registry real.

El cierre original reporta **681 pruebas aprobadas y una omisión prevista en 682 casos distintos**. La omisión corresponde al renderer de Evidently, cubierto en un entorno separado. Ese total se obtuvo con una repetición trazada de un caso HTTP que había agotado el tiempo de arranque; no representa un único primer intento sin incidentes. La causa raíz del timeout no quedó confirmada.

La extensión del panel tiene **13 pruebas focalizadas aprobadas** en esta sesión. Es otro alcance y otra fotografía del código: no debe sumarse automáticamente al total original ni presentarse como una repetición de toda la suite histórica.

El número de pruebas no equivale a porcentaje de cobertura. No se atribuye aquí un porcentaje de cobertura de código que no se haya medido.

## 7. Arquitectura general y organización

```text
Parquet mensual NYC TLC
  → Ingesta + manifiesto + SHA-256
  → Validación de esquema y calidad D-04
  → Filas elegibles + features + etiquetas/contexto separados
  → Particiones temporales y transformaciones ajustadas solo con train
  → Baseline y candidatos + evaluación
  → MLflow Tracking y Model Registry
  → Champion aprobado y carga verificada
  → FastAPI + Docker Compose

Datos posteriores y predicciones
  → Calidad + drift + desempeño cuando hay etiquetas maduras
  → Recomendación de revisión/reentrenamiento
  → Challenger + comparación independiente
  → Gate → revisión humana → promoción controlada o conservación del champion

Extensión posterior
  → Panel HTML → servidor local de lectura → reportes y estado de API
  → Chat → modelo generativo en Foundry → explicación de evidencia
```

### Mapa del repositorio

| Carpeta o archivo | Responsabilidad |
|---|---|
| `src/ingestion/` | Descarga, manifiestos y procedencia. |
| `src/validation/` | Esquemas, reglas, calidad real y excepciones. |
| `src/features/` | Etiquetas, calendario, contrato de features y artefactos. |
| `src/training/` | Ajuste de modelos, baseline, tracking y champion. |
| `src/evaluation/` | Evaluación y métricas. |
| `src/api/` | Serving, esquemas HTTP, carga del modelo y métricas operativas. |
| `src/monitoring/` | Calidad, PSI, desempeño y reportes. |
| `src/retraining/` | Triggers, cohortes, challenger, comparación y lifecycle. |
| `tests/` | Pruebas unitarias, de integración y de API. |
| `configs/` | Políticas, perfiles, configuraciones e identidades aprobadas. |
| `scripts/` | Arranque, smoke, auditorías, demos, CI, reproducción y panel. |
| `reports/` | Evidencia técnica y científica; muchos artefactos grandes permanecen locales. |
| `data/`, `models/`, `tracking/` | Datos, pesos y estado local excluidos de Git según las reglas del repositorio. |
| `dashboard/` | HTML, CSS y JavaScript del panel posterior. |
| `.github/workflows/ci.yml` | Automatización de integración continua. |

## 8. Herramientas: qué son y para qué se utilizaron

Las versiones siguientes son las registradas en el proyecto, no una recomendación de instalar las versiones más recientes.

| Herramienta o tecnología | Función específica |
|---|---|
| **Python 3.14.7** | Lenguaje del pipeline, APIs, verificadores, CLI y servidor del panel. |
| **Git** | Historial del código, cambios revisables, ramas y relación entre entregas. |
| **GitHub** | Repositorio remoto, pull requests y consulta del historial de CI. Git y GitHub cumplen funciones diferentes. |
| **GitHub Actions** | Ejecuta automáticamente builds y verificaciones ante eventos del repositorio. |
| **Pytest** | Framework de pruebas unitarias, integración, contratos HTTP y escenarios de operación. |
| **Ruff** | Análisis estático y comprobación de formato; detecta problemas de código sin entrenar modelos. |
| **pip, pip-tools y venv** | Instalación, resolución controlada de dependencias y aislamiento de entornos. |
| **setuptools y wheel** | Empaquetado e instalación del proyecto para verificarlo fuera del árbol fuente. |
| **Parquet** | Formato columnar de los datos; facilita lectura de columnas y procesamiento por bloques. |
| **PyArrow** | Lectura y escritura de Parquet, esquema, metadatos y procesamiento por lotes. Hay versiones fijadas distintas según el entorno. |
| **NumPy y SciPy** | Cálculo numérico, arrays, operaciones sobre errores y soporte de los modelos. |
| **pandas** | Dependencia del ecosistema MLflow/reportes; su compatibilidad motivó aislar Evidently. No se concatena necesariamente todo el histórico en un DataFrame. |
| **scikit-learn 1.9.1** | Pipeline y transformaciones; modelos SGDRegressor y MLPRegressor; consistencia entre ajuste e inferencia. |
| **LightGBM 4.7.0** | Entrenamiento de árboles potenciados y predictor champion/challenger. Usa una representación compacta propia y origen categórico nativo. |
| **joblib** | Persistencia de modelos y pipelines. La carga se limita a artefactos locales de confianza verificados. |
| **tzdata 2026.6** | Reglas de zona horaria reproducibles para interpretar Nueva York y sus cambios de horario. |
| **MLflow 3.16.1** | Tracking de parámetros/métricas/artefactos y Registry de versiones con alias champion. |
| **SQLite** | Persistencia local del backend y Registry de MLflow. Los artefactos se guardan por separado en disco. |
| **FastAPI 0.162.0** | Servicio HTTP de predicción, salud e información del modelo. |
| **Pydantic 2.14.3** | Validación estricta de solicitudes y respuestas del servicio. |
| **Starlette y Uvicorn** | Base ASGI y proceso servidor utilizados por FastAPI. |
| **HTTPX** | Cliente utilizado en la verificación de contratos HTTP y TestClient. |
| **Docker** | Empaqueta el runtime de serving y los entornos de CI. |
| **Docker Compose** | Coordina servicios y persistencia locales; conserva una copia aislada de MLflow para Docker. |
| **BuildKit/buildx** | Construcción de imágenes con plataforma y límites de recursos controlados en CI. |
| **Evidently 0.7.23** | Genera reportes JSON/HTML a partir de bins de distribuciones; el PSI y su política se verifican explícitamente. |
| **SHA-256** | Identifica bytes de datos, configuraciones y artefactos para comprobar integridad. Un hash no acredita por sí solo procedencia ni identidad del autor. |
| **HTML, CSS y JavaScript** | Interfaz del panel, gráficos, selección de períodos y conversación. |
| **Biblioteca estándar de Python** | Servidor del panel, carga acotada de `.env` y llamada HTTPS al modelo; esta extensión no exige un SDK Azure adicional. |
| **Microsoft Foundry/Azure OpenAI** | Modelo generativo externo del chat que interpreta la evidencia local. |
| **Visual Studio Code y PowerShell** | Entorno de trabajo y ejecución local en Windows. |
| **Markdown, JSON y configuraciones YAML compatibles** | Documentación legible y contratos estructurados; varios `.yaml` contienen JSON válido para evitar un parser adicional. |

### 8.1 Por qué MLflow y Git se complementan

Git explica cómo cambió el software. MLflow relaciona ejecuciones de modelado con parámetros, métricas, artefactos y versiones registradas. Un commit no sustituye un registro de experimentos y una versión de MLflow no sustituye el historial del código.

El experimento principal y el modelo registrado se identifican como `nyc-yellow-taxi-duration`. Las primeras versiones son baseline v1, SGD v2, MLP v3 y LightGBM v4; posteriormente se registra el LightGBM v5.

### 8.2 Evidently y el aislamiento de dependencias

Evidently 0.7.23 presentó incompatibilidad con pandas 3.1.1. En vez de modificar el runtime del champion, se mantuvo ese runtime y se creó un renderer con pandas 2.3.3 en `.venv-monitoring`. Los procesos intercambian bins JSON y se supervisan recursos.

Así, generar una visualización no exige alterar el entorno científico congelado. Los locks de Windows y Linux se mantienen separados. No se atribuyen a Evidently umbrales por defecto: la política PSI del proyecto se define y audita explícitamente.

## 9. Datos, procedencia y calidad

### 9.1 Inventario y procedencia

El inventario final del núcleo comprende **30 meses**: 2024 y 2025 completos y enero–junio de 2026. Los 24 archivos iniciales de 2024/2025 fueron aportados localmente y conservaron la procedencia **LOCAL_UNVERIFIED**; no se inventaron sus fechas ni URLs de descarga. Los seis archivos descargados de 2026 tienen URL y hash registrados.

La fuente temática es NYC Taxi and Limousine Commission, pero la autorización académica para usar un archivo local no certifica retrospectivamente su origen. Esta distinción forma parte del linaje.

### 9.2 Ingesta e idempotencia

La ingesta se parametriza por año y mes. Escribe temporales, limita reintentos, comprueba legibilidad Parquet y registra metadatos. Un manifiesto puede incluir tamaño, hash, período, esquema y procedencia.

Idempotencia significa que repetir una operación con la misma entrada no produce duplicaciones o cambios imprevistos. Si ya existe el mismo lote verificado, puede omitirse; si el contenido difiere, se señala conflicto. La implementación evita sobrescribir silenciosamente evidencia previa.

### 9.3 Calidad D-04

La calidad comprueba esquema, campos esenciales, fechas, duración, pertenencia al mes, zonas, nulos, pasajeros, volumen y otras condiciones del contrato. No todas las anomalías tienen la misma consecuencia: pueden excluir filas, producir advertencias o rechazar un lote.

La política D-04 v1 se aprobó y congeló. Para ciertos lotes hubo excepciones humanas ligadas al mes, hash y reporte. Se conservaron los **FAIL originales** y las exclusiones de filas inválidas. Una excepción no convierte una medición fallida en PASS ni modifica el umbral de todos los archivos futuros.

El plan actualizado registra 14 lotes que pasan calidad y 16 aceptados excepcionalmente dentro del inventario de 30. La autorización de uso, la procedencia y la calidad medida son dimensiones distintas.

### 9.4 Procesamiento y recursos

Los datos se procesan por bloques para controlar memoria. Se emplean estrategias como memmap, escritura secuencial y cálculos de cuantiles en disco. Que un archivo se decodifique completo no significa que todas sus filas estén simultáneamente en RAM.

Los perfiles aprobados distinguen preparación, entrenamiento e inferencia: por ejemplo, preparación 4 GiB libres/2 GiB RSS, entrenamiento 8/4 e inferencia final 6/2, junto con presupuestos de disco e hilos. Varias guardas de Windows son cooperativas o supervisadas; no se presentan como límites duros del sistema operativo para todo el pipeline.

## 10. Variables, etiqueta y prevención de leakage

### 10.1 Etiqueta

La duración objetivo se calcula como:

```text
duración_minutos = (instante_UTC_llegada − instante_UTC_recogida) / 60 segundos
```

Los timestamps históricos se interpretan con la zona `America/New_York`. Se apartan horas ambiguas o inexistentes por cambios de horario, en lugar de elegir silenciosamente una interpretación. La diferencia entre instantes UTC evita errores de duración al cruzar esos cambios.

### 10.2 Features del predictor

Las seis características semánticas son:

| Característica | Significado |
|---|---|
| `pickup_location_id` | Zona de origen. |
| `pickup_hour` | Hora local de recogida. |
| `pickup_weekday` | Día de la semana. |
| `pickup_month` | Mes de recogida. |
| `passenger_count` | Pasajeros, bajo la hipótesis de conocer el conteo al abordar. |
| `passenger_count_missing` | Indicador de ausencia del conteo. |

Un conteo ausente no se confunde con un cero observado: existe un indicador explícito de ausencia. Las categorías y transformaciones que necesitan ajuste se aprenden exclusivamente de train.

Para SGD/MLP se utiliza el preprocesamiento compartido de scikit-learn. LightGBM usa representación compacta y origen categórico nativo; no se afirma que los tres estimadores reciban exactamente la misma codificación matricial.

### 10.3 Variables excluidas

Se excluyen destino, hora de llegada, distancia real del taxímetro, tarifas, propinas, pagos, peajes y cargos finales. Algunas podrían ser muy predictivas, pero no son conocidas bajo el contrato del instante inicial.

El destino aparece únicamente en la **evaluación posterior por rutas**. No se utiliza para producir la predicción. La API rechaza campos extra para evitar incorporaciones accidentales.

Leakage también puede ocurrir al ajustar categorías con test, mezclar aleatoriamente períodos que deberían representar el futuro, usar etiquetas aún no maduras o escoger hiperparámetros después de observar el holdout. El proyecto incorpora controles para esas fronteras.

## 11. Diseño experimental y modelos

### 11.1 Las ventanas temporales no son intercambiables

| Ciclo | Entrenamiento | Validación | Evaluación reservada | Uso posterior |
|---|---|---|---|---|
| Comparación original | Todo 2024 | Enero–marzo 2025 | Abril–junio 2025, baseline/SGD/MLP | Julio–diciembre 2025 como replay. |
| Extensión LightGBM v4 | Todo 2024 | Enero–marzo 2025 | Enero–marzo 2026, nueva evaluación independiente de ese ciclo | No reajustar con el resultado final. |
| Challenger v5 | Todo 2025 | Enero–marzo 2026, declarado conocido | Abril–junio 2026, nueva comparación independiente | Gate aprobado antes de evaluar. |

Una ventana que fue independiente al evaluarse por primera vez no permanece desconocida para siempre. Q1 2026 se reconoce como validación conocida en el ciclo v5. No se comparan MAE de ventanas distintas como si fueran resultados sobre la misma población.

### 11.2 Candidatos

- **Baseline de mediana:** predice un valor constante obtenido de train; la mediana es una referencia coherente con minimizar error absoluto. Se calculó de forma exacta, no a partir de una pequeña muestra.
- **SGDRegressor con pérdida Huber:** regresor incremental de costo contenido que permite entrenamiento por bloques.
- **MLPRegressor, MLP16:** red neuronal con una capa oculta de 16 unidades, bajo el perfil aprobado de una pasada.
- **LightGBM:** árboles potenciados, con 100 árboles en el ajuste original y tratamiento compacto de variables.

V4 se ajustó con **41.119.495 viajes elegibles de 2024**. La mediana baseline fue **12,983333 minutos**. V5 se ajustó desde cero con **48.144.298 viajes elegibles de 2025**. No se realizó búsqueda de hiperparámetros ni se atribuye una optimización exhaustiva a estos resultados.

### 11.3 Métricas

| Métrica | Interpretación |
|---|---|
| MAE | Promedio de los errores absolutos, en minutos. Métrica principal. |
| RMSE | Raíz del promedio del error al cuadrado; penaliza con más fuerza errores grandes. |
| MedAE | Mediana del error absoluto; describe el caso central. |
| P90 de error absoluto | Umbral por debajo del cual cae aproximadamente el 90 % de errores absolutos de la población evaluada. |

Un MAE de 7,74 minutos **no** es una exactitud del 92,26 %, un intervalo de confianza ni una garantía de error máximo de ±7,74 minutos para cada viaje. P90 tampoco es un intervalo predictivo individual.

Se calculan métricas sobre la población completa elegible y cuantiles exactos; no se promedian percentiles calculados de manera independiente por bloque. Se complementa el resultado global con meses, franjas de seis horas y veinte rutas congeladas.

## 12. Resultados científicos observados

### 12.1 Primera comparación: validación y test de 2025

| Ventana | Modelo | MAE, minutos |
|---|---|---:|
| Enero–marzo 2025 | Baseline | 7,741890 |
| Enero–marzo 2025 | SGD Huber | 6,876910 |
| Enero–marzo 2025 | MLP16 | 11,856108 |
| Abril–junio 2025 | Baseline | 9,032999 |
| Abril–junio 2025 | SGD Huber | 7,965068 |
| Abril–junio 2025 | MLP16 | 10,717683 |

SGD fue seleccionado mediante validación antes de abrir el test original. MLP resultó peor que el baseline bajo esa configuración; esto no demuestra que todas las redes neuronales sean inadecuadas para el problema. Su frecuencia alta de predicciones recortadas es otra limitación registrada.

### 12.2 Evaluación independiente de la extensión LightGBM: Q1 2026

Se evaluaron **10.937.087 viajes**, mismos registros para los tres modelos congelados:

| Modelo | MAE, minutos |
|---|---:|
| Baseline | 9,141254 |
| SGD Huber | 8,352735 |
| LightGBM v4 | **7,742891** |

LightGBM mejoró el MAE observado aproximadamente un 15,297 % respecto del baseline y un 7,301 % respecto de SGD. El champion inicial se eligió mediante decisión humana.

La mejora global no fue uniforme: LightGBM tuvo mayor MAE que SGD en **14 de las 20 rutas** estudiadas. Es compatible ganar globalmente y perder en muchos grupos porque las poblaciones y los tamaños de los grupos no son iguales. No se documenta que el sistema garantice equidad ni superioridad por cada ruta.

### 12.3 Gate del challenger: Q2 2026

Se compararon **11.603.243 viajes** de abril–junio de 2026:

| Modelo | MAE | RMSE | MedAE | P90 absoluto |
|---|---:|---:|---:|---:|
| Champion LightGBM v4 | 8,096751 | 12,634822 | 5,314210 | 17,904528 |
| Challenger LightGBM v5 | 8,037052 | 12,515600 | 5,279114 | 17,752281 |

Todas las métricas están en minutos. La mejora relativa de MAE se calcula como:

```text
mejora = (MAE_champion − MAE_challenger) / MAE_champion × 100
       = aproximadamente 0,737317 %
```

El mínimo aprobado era **2 %**. Resultado: **CHALLENGER_REJECTED**. V4 conserva champion; v5 permanece registrado sin ese alias. Los otros controles y los 27 segmentos requeridos cumplieron el protocolo.

El umbral del 2 % es una regla operativa de aceptación. No es una prueba de significancia estadística ni demuestra equivalencia estadística entre modelos. Tampoco se documenta aquí un retorno económico que justifique ese umbral fuera del contexto aprobado.

## 13. MLOps: ciclo operativo completo

### 13.1 Qué añade MLOps al aprendizaje automático

MLOps integra prácticas de software, datos y operación para gestionar modelos durante su ciclo de vida. En este sistema une datos identificables, calidad, entrenamiento reproducible, evaluación temporal, versiones registradas, servicio, observación y cambios controlados.

Un modelo puede tener código correcto y fallar por datos distintos a los de entrenamiento. También puede tener buena métrica offline y fallar al cargar en el servicio. Por eso se separan calidad del software, calidad de los datos, desempeño predictivo y salud operativa.

### 13.2 Registro, aprobación y carga

MLflow conserva parámetros, métricas y artefactos. El alias `champion` identifica una versión aprobada, pero el servicio resuelve una versión fija y verifica identidad e integridad antes de deserializarla.

La aprobación está asociada a versión, run y hashes. No se carga «la última versión disponible» por comodidad. La API carga el modelo al arrancar y expone la versión efectivamente cargada. Cambiar un alias en MLflow no recarga automáticamente un proceso ya iniciado.

### 13.3 Contrato de FastAPI

| Ruta | Función |
|---|---|
| `POST /predict` | Recibe origen, fecha/hora con offset y pasajeros opcionales; devuelve minutos, unidad, versión y fecha de predicción. |
| `GET /health` | Indica readiness local: modelo cargado y servicio preparado. |
| `GET /model-info` | Informa identidad y versión del modelo cargado, junto con metadatos del contrato. |

Ejemplo de solicitud válida:

```json
{
  "pickup_datetime": "2026-03-12T08:30:00-04:00",
  "pickup_location_id": 161,
  "passenger_count": 1
}
```

La API exige tipos estrictos, fecha con offset y zona del catálogo. Los pasajeros son opcionales/null o enteros de 0 a 6. Rechaza booleanos como enteros, campos adicionales y variables posteriores.

Los errores controlados incluyen 422 por entrada inválida, 503 por modelo no disponible y 500 por un fallo inesperado de predicción. No se devuelve una predicción ficticia si falta el artefacto aprobado.

### 13.4 Puertos y servicios distintos

| Servicio | Dirección habitual | Observación |
|---|---|---|
| MLflow nativo | `http://127.0.0.1:5000` | Registry local original. |
| MLflow en Compose | `http://127.0.0.1:5001` | Copia aislada para Docker. |
| API de predicción en Compose | `http://127.0.0.1:8080` | Servicio de LightGBM consultado por el panel. |
| Panel HTML | `http://127.0.0.1:8090` | Lectura de evidencia y chat. |
| Modelo generativo Foundry | Endpoint HTTPS externo | Responde al chat; es independiente de FastAPI. |

El arranque nativo documentado de FastAPI también puede utilizar el puerto 8000. El panel consulta específicamente el 8080; un servicio iniciado en otro puerto no se detecta mediante esa consulta fija.

Que MLflow esté encendido no significa que FastAPI esté encendido. Que el chat de Foundry responda no significa que la API de duración esté disponible. Cada componente tiene su propia verificación.

## 14. Monitoreo de calidad, drift y desempeño

### 14.1 Tres dimensiones diferentes

- **Calidad de datos:** si el lote satisface las reglas de estructura, validez y uso aprobado.
- **Data drift:** si cambió la distribución de las entradas frente a la referencia.
- **Desempeño:** cuánto se equivocan las predicciones cuando existen etiquetas observadas maduras.

Un cambio de distribución no prueba por sí mismo una degradación, y un aumento del error no demuestra por sí solo su causa. El drift de entradas tampoco equivale automáticamente a concept drift, es decir, un cambio de la relación entre entradas y objetivo.

### 14.2 PSI

El Population Stability Index resume diferencias entre proporciones por bins. Una forma habitual de expresarlo es:

```text
PSI = suma_i (p_i − q_i) × ln(p_i / q_i)
```

La implementación del proyecto controla categorías, suavizado y referencia. Usa conteos completos, seis variables discretas, alpha 0,5, al menos 1.000 viajes y alerta cuando **PSI > 0,20**. Compara cada mes de julio–diciembre de 2025 con el mismo mes de train 2024 para considerar la estructura estacional de la referencia.

### 14.3 Replay real de 2025

Se evaluaron **24.266.924 viajes elegibles** con el champion congelado:

| Mes | Viajes | MAE, minutos | Features con PSI > 0,20 |
|---|---:|---:|---|
| Julio 2025 | 3.841.674 | 7,369577 | Pasajeros e indicador de ausencia. |
| Agosto 2025 | 3.524.959 | 7,356742 | Indicador de ausencia de pasajeros. |
| Septiembre 2025 | 4.192.264 | 8,126385 | Ninguna. |
| Octubre 2025 | 4.359.033 | 8,207974 | Ninguna. |
| Noviembre 2025 | 4.104.925 | 8,099161 | Ninguna. |
| Diciembre 2025 | 4.244.069 | 8,614525 | Pasajeros e indicador de ausencia. |

La serie muestra meses con mayor MAE sin alerta PSI en las variables observadas. Por tanto, no hay evidencia para atribuir toda variación del error al drift de pasajeros. Las variables de pasajeros y ausencia están relacionadas y sus alertas no deben tratarse como causas independientes demostradas.

### 14.4 Etiquetas y disponibilidad

Se utilizan cortes por recogida en Nueva York y maduración de etiquetas con una ventana adicional de 24 horas UTC. Las predicciones se producen con features iniciales y las etiquetas se unen después por identidad de fila.

Si no hay etiquetas, el desempeño es **NOT_AVAILABLE**: no se simula MAE ni se reemplaza con drift. La maduración de eventos no certifica que el archivo mensual TLC ya estuviera publicado en la fecha histórica.

Es un **replay retrospectivo**. No hay observaciones continuas del servicio en 2025 ni una disponibilidad histórica acreditada. Las observaciones operativas de la API corresponden a sus ejecuciones actuales documentadas.

## 15. Reentrenamiento, promoción y rollback

### 15.1 Triggers

Las reglas aprobadas recomiendan revisión/reentrenamiento cuando:

1. La misma feature tiene PSI superior a 0,20 en dos meses consecutivos.
2. El MAE supera estrictamente el 115 % de la referencia congelada de validación durante dos meses consecutivos.
3. El reloj de replay señala revisión trimestral, como aviso de revisión.

La referencia MAE de v4 es aproximadamente 6,496404 minutos y el 115 % equivale a 7,470865 minutos. Los meses faltantes no forman parejas consecutivas y se comprueban soporte, calidad y cobertura.

T32 produjo **RETRAIN_RECOMMENDED**, sustentado en julio/agosto para ausencia de pasajeros y en pares posteriores para MAE. Esa recomendación no ejecuta el entrenamiento por sí sola.

### 15.2 Gate antes de la promoción

El candidato requiere mejora de MAE de al menos 2 %, ausencia de empeoramiento global en RMSE/P90, aumento máximo del 5 % en MAE/P90 de cada segmento requerido, soporte mínimo de 1.000 filas y controles de integridad, calidad y smoke.

La falta de evidencia puede producir `NOT_EVALUABLE` o bloqueo. Un gate favorable habilita revisión humana; no aplica automáticamente champion. V5 falló el mínimo global de mejora de MAE.

### 15.3 Recuperación operacional

Promoción y rollback coordinan identidad del modelo, alias, aprobación, recarga/reinicio y verificación HTTP. Se registra un diario con estados y evidencia. Si una etapa falla, hay mecanismos de compensación.

**Lo demostrado en el cierre:** promoción, rollback desde otro proceso y recuperación tras fallo HTTP utilizando MLflow y FastAPI reales, pero modelos sintéticos aislados. No fue una promoción real de v5 ni una demostración de mejora científica de esos modelos constantes.

Se opera con controles de conflicto y un único operador según el alcance acordado. No se afirma una transacción distribuida atómica entre Registry, archivos y HTTP.

## 16. Git, GitHub Actions y CI

### 16.1 Qué se versiona

Git conserva código, configuración, documentación, tests y fixtures pequeñas. Las exclusiones evitan subir Parquet grandes, pesos, `.env`, bases SQLite y artefactos locales de MLflow.

Algunos reportes estructurados solo existen localmente; los Markdown públicos resumen la evidencia y sus identidades. Clonar el repositorio no descarga el dataset ni reconstruye automáticamente el Registry científico original.

### 16.2 Qué hace `ci.yml`

El workflow se activa en PR hacia `main`, pushes a `main` y ramas `ci/**`, o manualmente. Usa Ubuntu 24.04, timeout de 20 minutos, permisos de lectura del repositorio y cancelación de ejecuciones anteriores del mismo grupo.

Sus operaciones incluyen:

1. Obtener el código con una versión de la acción de checkout fijada por SHA.
2. Preparar BuildKit con identidad y recursos controlados.
3. Construir imágenes de CI, monitoreo y producción Linux amd64.
4. Ejecutar Ruff, comprobación de formato, `pip check`, Pytest y smoke HTTP con fixtures.
5. Verificar Evidently en un entorno separado.
6. Comprobar que la imagen de producción usa el usuario esperado y excluye datos raw y `.env`.

CI utiliza fixtures y exige un checkout aislado sin el Registry real. Comprueba incluso que, sin modelo aprobado disponible, la API responda 503 en lugar de fingir éxito.

**El workflow implementa integración continua. No despliega a producción, no descarga todos los datos, no reentrena los modelos reales ni promueve candidatos.** La existencia de CI no equivale a CD o entrenamiento continuo automático.

Una ejecución de CI verde corresponde a una revisión concreta del código; no certifica cambios locales posteriores que todavía no se hayan enviado ni ejecutado en ese workflow.

## 17. Reproducibilidad y seguridad operacional

La reproducibilidad combina código versionado, dependencias fijadas con hashes, configuraciones identificables, manifests de datos, modelos congelados, seeds y registro de métricas. Los entornos se separan cuando existen incompatibilidades justificadas.

La reproducción final del núcleo construyó un export, verificó hashes y usó un entorno limpio con wheels disponibles en caché, sin descargas externas. Si faltan los artefactos o wheels necesarios, el proceso debe detenerse; no se garantiza reproducción offline desde un clon vacío.

Los hashes acreditan que los bytes coinciden con una referencia. No son una firma digital de autor ni un sello externo de procedencia. Verificar hashes antes de deserializar reduce modificaciones accidentales, pero la confianza en los artefactos y en la referencia sigue siendo necesaria.

Se aplican restricciones de loopback, validación estricta, ausencia de secretos en Git, límites de recursos, registro acotado y errores controlados. Son medidas acordes con una demostración local; no certifican endurecimiento empresarial ni exposición pública segura.

Los incidentes permanecen documentados: incompatibilidad de dependencias, exceso de presupuesto de descarga, límite de memoria durante un fit, dificultades de permisos y timeout de arranque. Resolverlos sin borrar la evidencia fortalece la auditabilidad.

## 18. Extensión posterior: panel HTML y chat de Foundry

### 18.1 Función del panel

El panel permite seleccionar período y ejecución, visualizar MAE, RMSE, MedAE, P90, cobertura y alertas PSI, revisar calidad y leer la decisión del gate. Se alimenta de publicaciones `MONITORING_REAL` completas, la configuración del champion y comparaciones reales completas.

Está implementado en `dashboard/index.html`, `dashboard/style.css` y `dashboard/app.js`, con servidor en `scripts/mlops_dashboard.py`. El servidor utiliza la biblioteca estándar y no necesita cargar los modelos de duración.

El estado de la API se consulta por separado en el puerto 8080. El indicador «API no disponible» se refiere a ese servicio local y no significa que MLflow o Foundry estén fallando. El champion mostrado desde configuración tampoco confirma por sí solo el alias actual del Registry.

### 18.2 Conexión actual del chat

La configuración acordada usa un archivo `.env` local:

```dotenv
FOUNDRY_ENDPOINT=https://tu-recurso.openai.azure.com
FOUNDRY_API_KEY=TU_CLAVE_PRIVADA
FOUNDRY_MODEL=nombre-del-despliegue
```

Estos son ejemplos ficticios: **este documento no contiene credenciales reales**. `.env` queda fuera de Git; `.env.example` contiene campos vacíos. Las variables del proceso tienen prioridad y el archivo se carga al iniciar el servidor.

El chat utiliza Chat Completions y el encabezado `api-key` por HTTPS. Acepta la base del recurso, `/openai/v1`, la URL completa de Chat Completions y adapta `/openai/v1/responses` a la ruta de Chat Completions del mismo recurso. La API key se usa en el servidor, no en JavaScript ni en las respuestas del panel.

Esta conexión consulta **directamente un modelo desplegado**, no el agente de Foundry originalmente propuesto. No hereda automáticamente las instrucciones, herramientas o memoria de un agente existente.

En esta sesión se verificó la conectividad real con una consulta mínima que solicitó responder `OK`; el servicio devolvió ese texto. Esa prueba demuestra conectividad y autenticación en ese momento, no disponibilidad permanente ni exactitud de todas las respuestas analíticas.

### 18.3 Evidencia que recibe el modelo y límites

Al enviar una pregunta, el servidor agrega un resumen de reportes, rutas fuente, métricas, comparación y estado actual de la API. También envía el historial reciente de la conversación. No envía pesos ni filas individuales del dataset por este mecanismo.

El modelo recibe instrucciones para responder en español, citar evidencia y distinguir replay de observación actual. No se le adjuntan herramientas para entrenar, promover o modificar el proyecto. La salida se representa como texto para evitar ejecutar contenido generado.

El diseño aporta contexto al modelo; no equivale a implementar un motor completo de RAG con índice vectorial y recuperación semántica. Tampoco garantiza ausencia de alucinaciones. Los cálculos y decisiones oficiales siguen siendo los reportes verificables del pipeline.

Cuando se usa el chat, consultas y resúmenes salen del equipo hacia el proveedor configurado. No hay evidencia de que el chat se haya sometido a una evaluación extensa de fidelidad, citas, inyección de instrucciones o calidad pedagógica.

## 19. Conclusiones desde ingeniería de software

1. **La especificación hizo verificables las decisiones.** Los contratos conectaron la intención con tareas, configuraciones y pruebas. Con IA, esto proporcionó límites revisables para la implementación.
2. **La modularidad permitió separar fallos y responsabilidades.** Reportes, serving, entrenamiento y chat no necesitan compartir un único proceso o entorno.
3. **Las pruebas verifican comportamientos, no solo salidas exitosas.** Rechazar un dato inválido o devolver 503 puede ser el resultado correcto.
4. **No basta con contar tests para demostrar TDD.** El proyecto respalda una práctica sólida de verificación, pero la secuencia estricta de desarrollo requiere evidencia específica.
5. **La compatibilidad se trató como un problema de arquitectura.** El aislamiento de Evidently evitó cambiar el runtime del champion para generar reportes.
6. **CI y reproducción reducen diferencias entre entornos.** Sus resultados dependen del commit, los artefactos y las condiciones realmente comprobadas; no certifican cualquier equipo futuro.
7. **La reversibilidad aporta valor operativo.** Registrar un cambio y poder compensarlo es una capacidad distinta de simplemente construir una imagen Docker.
8. **La documentación extensa necesita control de vigencia.** Conservar historia es útil, pero los estados antiguos deben distinguirse de los cierres actuales para no confundir a personas ni asistentes.
9. **La IA requiere supervisión basada en evidencia.** Las afirmaciones del agente se revisan contra código, pruebas y recibos, sin atribuirle resultados no medidos.
10. **El cierre técnico y el académico son distintos.** Ejecutar la reproducción por otro integrante y realizar la defensa oral seguían no verificados en el cierre original.

## 20. Conclusiones desde machine learning

1. **El instante de predicción domina la selección de features.** Excluir distancia y llegada evita una precisión engañosa obtenida con información futura.
2. **El baseline es indispensable.** La mediana permitió identificar que MLP no aportó mejora bajo el perfil probado.
3. **La evaluación temporal representa mejor este escenario que una mezcla aleatoria indiscriminada.** Se respetaron ventanas y se reconoció cuándo una ventana dejaba de ser desconocida.
4. **LightGBM mostró la mejor mejora global en la evaluación inicial independiente.** El resultado se limita a esas poblaciones y a las hipótesis de entrada aprobadas.
5. **Una mejora global puede ocultar pérdidas por segmento.** Las 14 rutas con peor MAE frente a SGD justifican mantener evaluación desagregada.
6. **Datos más recientes no garantizan una mejora suficientemente grande.** V5 mejoró solo 0,737317 % el MAE de Q2 2026 y no superó el gate del 2 %.
7. **Rechazar un candidato también es un resultado válido de MLOps.** El sistema conservó estabilidad y criterio de aceptación sin forzar un ganador nuevo.
8. **Drift es una señal de revisión, no una prueba causal.** El aumento del error en meses sin alerta PSI demuestra que no basta un único indicador.
9. **Las limitaciones del dataset condicionan cualquier conclusión.** Procedencia local no verificada, exclusiones y excepciones impiden generalizar los resultados a todos los viajes raw sin matices.
10. **No se demostró suficiencia comercial del error.** Un MAE cercano a ocho minutos puede ser aceptable o insuficiente según el uso; falta una evaluación de utilidad con usuarios y costos reales.

## 21. Limitaciones y posibles mejoras

### Limitaciones reconocidas

- Ejecución local; no se acredita alta disponibilidad ni servicio continuo de producción.
- Replay retrospectivo; no se demuestra disponibilidad histórica de los archivos TLC.
- Ausencia de una búsqueda amplia de hiperparámetros y de una comparación exhaustiva de familias de modelos.
- Predicción sin destino ni tráfico en vivo, por el contrato aprobado.
- Métricas agregadas que no describen por completo la incertidumbre de cada viaje.
- Excepciones de calidad y procedencia `LOCAL_UNVERIFIED` conservadas.
- Revisión cruzada humana y defensa oral pendientes en el cierre original.
- Panel y chat posteriores con pruebas propias, sin atribuirles el cierre histórico completo.

### Mejoras propuestas, no implementaciones certificadas

- Evaluar el uso real con usuarios y definir el error tolerable por caso de uso.
- Investigar desempeño por rutas, horas y poblaciones con soporte suficiente.
- Diseñar una nueva campaña de hiperparámetros con presupuesto y holdout nuevos.
- Incorporar incertidumbre predictiva y comprobar calibración/cobertura.
- Investigar variables adicionales solo si están disponibles al instante de predicción y se aprueba un nuevo contrato causal.
- Hacer configurable la dirección de la API que consulta el panel.
- Evaluar fidelidad de las respuestas del chat y exactitud de sus referencias.
- Documentar Red–Green–Refactor explícitamente si se desea certificar TDD en futuras entregas.
- Considerar despliegue cloud u orquestación solo cuando un requisito justifique su costo y complejidad.

## 22. Glosario esencial

| Término | Definición en este contexto |
|---|---|
| Feature | Variable utilizada para predecir. |
| Target o etiqueta | Duración observada que el modelo intenta estimar. |
| Train | Datos usados para ajustar parámetros o transformaciones aprendidas. |
| Validación | Datos destinados a comparar alternativas bajo un protocolo. |
| Test/holdout | Ventana reservada para evaluación independiente de ese ciclo. |
| Leakage | Incorporación indebida de información futura o ajena al momento de predicción. |
| Champion | Versión aprobada como modelo de referencia operativo. |
| Challenger | Candidato que busca superar al champion. |
| Run | Ejecución identificable de un experimento o proceso. |
| Tracking | Registro de parámetros, métricas y artefactos de ejecuciones. |
| Registry | Catálogo de modelos registrados y versiones. |
| Alias | Nombre que referencia una versión, como `champion`. |
| Lineage o linaje | Relación trazable entre datos, transformación, modelo y resultado. |
| Gate | Regla o conjunto de condiciones para permitir un avance. |
| Idempotencia | Repetir una operación sin duplicaciones o efectos inesperados sobre el mismo estado. |
| Fixture | Dato o recurso controlado para pruebas. |
| Mock | Sustituto de una interacción externa dentro de una prueba. |
| Smoke test | Comprobación mínima de funcionamiento de un componente. |
| Readiness | Capacidad actual del servicio de atender solicitudes válidas. |
| Replay | Ejecución retrospectiva sobre eventos históricos. |
| Drift | Cambio observado en una distribución o relación del problema. |
| PSI | Índice usado aquí para comparar distribuciones de entrada. |
| Rollback | Retorno controlado a una versión anterior. |
| Compensación | Acción para recuperar un estado coherente tras completar solo parte de un cambio. |
| Lock de dependencias | Relación fijada de paquetes/versiones y hashes para instalación controlada. |
| SDD | Desarrollo guiado por especificaciones. |
| TDD | Desarrollo guiado por el ciclo prueba fallida → implementación → refactorización. |
| CI | Integración continua: verificaciones automáticas de cambios. |
| CD | Entrega o despliegue continuo; no lo implementa el workflow actual. |
| MLOps | Prácticas para construir, verificar, desplegar y operar sistemas con modelos de ML. |

## 23. Preguntas sugeridas para estudiar en NotebookLM

1. Explica el proyecto a una persona que conoce Python pero no MLOps.
2. Relaciona intención, especificación, tarea, prueba y evidencia con un ejemplo de anti-leakage.
3. ¿Qué evidencia respalda SDD y qué falta para afirmar TDD estricto en todo el proyecto?
4. ¿Qué problema resuelve cada herramienta y por qué Git no sustituye a MLflow?
5. ¿Cómo se evitó usar información posterior al viaje?
6. Compara los tres ciclos temporales sin mezclar sus poblaciones de evaluación.
7. ¿Por qué LightGBM v4 fue elegido y por qué v5 fue rechazado?
8. ¿Qué diferencia existe entre calidad, data drift, concept drift y desempeño?
9. ¿Qué prueba CI y qué operaciones científicas no ejecuta?
10. ¿Qué demostraron los escenarios sintéticos de rollback y qué no demostraron?
11. Explica por qué el chat puede funcionar mientras la API local figura como no disponible.
12. Prepara una defensa oral que separe resultados, limitaciones y mejoras propuestas.

## 24. Fuentes internas y trazabilidad

Estas son las principales fuentes examinadas. Son referencias al repositorio, no evidencia de que todos sus enlaces o servicios estén disponibles remotamente. El contenido sustantivo necesario para comprender la guía está desarrollado arriba.

| Fuente | Evidencia o contexto que aporta |
|---|---|
| [README](../README.md) | Síntesis del núcleo, resultados y formas de ejecución. |
| [Intención](../intent.md) | Objetivo, usuarios, restricciones e instrucciones al agente. |
| [Especificación](../spec.md) | Requisitos y contratos técnicos. |
| [Plan](../plan.md) | T01–T38, decisiones, dependencias y gates. |
| [Arquitectura](architecture.md) | Diseño lógico y evolución histórica. |
| [ADR local](adr/0001-arquitectura-local.md) | Decisión de arquitectura local. |
| [Decisiones](decisions.md) | Registro de decisiones y riesgos. |
| [Entorno](t03-environment.md) | Dependencias, empaquetado y verificación inicial. |
| [Ingesta](t06-t07-ingestion.md) | Procedencia, hashes, idempotencia y casos de prueba. |
| [Calidad D-04](d04-quality-proposal.md) | Evidencia, reglas y excepciones de calidad. |
| [Features](t12-t13-features.md) | Causalidad, contrato de variables y tratamiento temporal. |
| [Comparación original](../reports/evaluation/t17_model_comparison.md) | Métricas baseline/SGD/MLP y auditoría. |
| [Evaluación LightGBM](../reports/evaluation/lightgbm_final_evaluation.md) | Comparación independiente Q1 2026. |
| [Champion](../reports/model_selection.md) | Decisión v4 y limitaciones por rutas. |
| [Serving](t20-t22-serving.md) | API, validación, carga segura y estados HTTP. |
| [Docker](t23-t25-docker.md) | Construcción, servicios y persistencia. |
| [Workflow CI](../.github/workflows/ci.yml) | Eventos, builds y verificaciones automatizadas. |
| [Checks CI](../scripts/ci_checks.py) | Lint, formato, dependencias, tests y smoke. |
| [Monitoreo](t29-t31-monitoring.md) | PSI, etiquetas, entornos y límites del replay. |
| [Resultados del replay](../reports/monitoring/t29-t31_monthly_replay.md) | Seis meses de métricas y auditoría. |
| [Protocolo retraining](t32-t34-retraining.md) | Cohortes, triggers, gate y recursos. |
| [Trigger T32](../reports/retraining/t32_trigger.md) | Recomendación real y reglas activadas. |
| [Challenger T33](../reports/retraining/t33_challenger.md) | Entrenamiento y registro de v5. |
| [Comparación T34](../reports/retraining/t34_comparison.md) | Métricas Q2 2026 y rechazo de v5. |
| [Perfil retraining](../configs/retraining.yaml) | Umbrales aprobados y ventanas del ciclo. |
| [Cierre técnico](../reports/final/completion.md) | Pruebas finales, incidentes y revisión humana pendiente. |
| [Presentación](../reports/final/presentation.md) | Síntesis académica del núcleo. |
| [Historial de entregas](commit-history.md) | Evolución de las publicaciones y sus alcances. |
| [Guía del panel](dashboard.md) | Configuración de la extensión y límites de conexión. |
| [Servidor del panel](../scripts/mlops_dashboard.py) | Lectura de reportes y conexión al modelo con API key. |
| [Pruebas del panel](../tests/unit/test_dashboard.py) | Verificación de lectura, HTTP, configuración y protección de secretos. |

**Síntesis final para interpretación académica:** este proyecto demuestra un ciclo MLOps local con contratos explícitos, experimentos temporales, evidencia de pruebas y cambios controlados. Su aporte no es afirmar que consiguió el mejor predictor posible, sino mostrar cómo construir y operar un modelo con criterios verificables, reconocer limitaciones y conservar decisiones auditables con apoyo de IA.
