"""Motor de rastreo de vuelos baratos (Fase 1).

Arquitectura:
    models.py      -> estructuras de datos (búsqueda, pasajeros, opciones, ofertas)
    config.py      -> ajustes desde variables de entorno (.env)
    dates.py       -> ventanas de fechas y muestreo inteligente
    links.py       -> deep links (Google Flights tfs, Ryanair, Skyscanner)
    providers/     -> fuentes de precio intercambiables (Ryanair, Google Flights, SerpApi)
    engine.py      -> orquestación: ida/vuelta flexible y ruta con Hub
    report.py      -> salida legible por consola
"""

__version__ = "0.1.0"
