![ARA 1045 demo](assets/demo.gif)

# ARA 1045 — Monitor de Agua Potable

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![logo](assets/logo.svg)

**Un panel de planta de tratamiento para tus indicadores.** TypeScript · local/private · `127.0.0.1:10450` · EN/PT/ES

## Qué hace

ARA 1045 sigue indicadores de agua potable — cloro libre, pH, turbidez y coliformes — frente a rangos de referencia comunes, generando una puntuación de 0–100 y alertas en lenguaje simple.

## Cómo ejecutarlo

Demo determinista sin conexión:

```sh
./bin/ara1045 demo
```

```json
{
  "readings": {
    "chlorine_mg_l": 0.6,
    "ph": 7.2,
    "turbidity_ntu": 0.8,
    "coliforms_cfu_100ml": 0,
    "temperature_c": 21
  },
  "overall": "ok",
  "score": 100,
  "params": [
    {
      "key": "chlorine",
      "value": 0.6,
      "unit": "mg/L",
      "level": "ok",
      "range": "0.2–2"
    },
    {
      "key": "ph",
      "value": 7.2,
      "unit": "",
  ...
```

Comando principal con el ejemplo incluido:

```sh
./bin/ara1045 evaluate exemplo/leituras.json
```

Interfaz web (inglés por defecto, selector EN/PT/ES, preferencia guardada):

```sh
./bin/ara1045 serve   # http://127.0.0.1:10450
```

Captura:

![print](assets/print.png)

Gráfico generado por el propio código (comando `grafico`):

![grafico](assets/grafico.svg)

## API (solo local)

- `GET /api/health` → `{"ok":true,"agente":"ara1045","porta":10450}`
- `GET /api/demo`
- `POST /api/evaluate` with the same JSON shape as `exemplo/leituras.json`

## Pruebas

```sh
make check
```

`make check` ejecuta las pruebas (incluida la cobertura trilingüe de UI/READMEs), regenera `assets/grafico.svg` y lo compara, y ejecuta la demo y el comando principal con el ejemplo.

## Privacidad

Corre solo en `127.0.0.1:10450`. Sin nube, sin telemetría, sin peticiones externas, solo biblioteca estándar, cero dependencias. Tus datos nunca salen de tu máquina.

## Límites honestos

Los rangos son orientación operativa común, no la norma oficial de tu país. Este monitor no reemplaza el análisis de laboratorio, la empresa de agua ni la autoridad sanitaria. Si hay coliformes o aviso oficial, sigue la orientación oficial.

## Licencia

MIT © 2026 allyxzs. Ver [LICENSE](LICENSE).
