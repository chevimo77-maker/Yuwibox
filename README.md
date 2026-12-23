# YuwiBox

Prototipo de una caja de mensajes de voz para niños pequeños, con pantalla y un solo dial. El nombre es provisional.

**No es un producto terminado ni certificado. No se la des a un niño.**

| Carpeta | Contenido |
|---|---|
| `index.html` | Tracker del prototipo, copia de solo lectura |
| `modelo-3d/fuente/` | Archivos fuente del modelo 3D, en Partdown |
| `modelo-3d/stl/` | Piezas para imprimir, en milímetros. `bands.stl` se imprime dos veces, en TPU |

## Estado del modelo

Son estimaciones por simulación. Nadie ha impreso ni montado la caja.

| Prueba | Factor | Mínimo |
|---|---|---|
| Caída de 85 cm, recta sobre el dial: cuerpo | 1,58 | 1,5 |
| La misma, con el golpe repartido 3 a 1 entre los lados | 1,22, no pasa | 1,5 |
| Tirón del dial, unos 9 kg: aro de luz | 7,1 | 2 |

## Antes de imprimir

- Mide la pantalla, el encoder y el cable: sus medidas en el modelo son aproximadas.
- Pide a una persona cualificada que revise el diseño antes de usarlo.

## Riesgos abiertos

- Con cable, no es adecuada para menores de 3 años: un cable puede estrangular.
- El volumen solo lo limitará el programa, que todavía no existe.
- Falta la prueba de caída real, desde 85 cm.

## Página pública

https://chevimo77-maker.github.io/Yuwibox/

- `index.html`, `publico.js`: plan de avance, solo para leer.
- `datos.json`: copia fija de tareas, compras, riesgos y bitácora del 23 de diciembre de 2026. No se actualiza sola.
- `visor.js`, `visor.css`, `textos.js`: visor 3D, con las pestañas Modelo, Probar, Armar y Pruebas.
- `modelo.json`: todas las piezas. `armar.json`: compras y pasos. `pruebas.json`: resultados de la simulación. `retratos.js`: personas de la pestaña Probar.
- `logo.svg`: logo.
