# Cuotas de IA para GNOME

Consulta el porcentaje restante de Claude y Codex desde la barra superior. Pulsa el indicador y elige **5 horas** o **Semanal**. El anillo exterior corresponde al periodo seleccionado. El interior muestra el otro periodo.

## Instalación

Probado en Ubuntu 24.04 con GNOME Shell 46. Comprueba tu versión con `gnome-shell --version`. Solo se declara compatibilidad con GNOME 46. Necesitas `gnome-extensions` y Python 3.11 o posterior en `/usr/bin/python3`.

Desde la carpeta del proyecto, ejecuta sin sudo:

```sh
python3 build.py
gnome-extensions install cuotas-ia@local.shell-extension.zip
```

Si ya tienes el ZIP instalable, basta con el segundo comando. Para actualizar una instalación existente, añade `--force` después de `install`. Cierra la sesión del escritorio y vuelve a entrar. Activa la extensión:

```sh
gnome-extensions enable cuotas-ia@local
gnome-extensions info cuotas-ia@local
```

Para quitarla, ejecuta `gnome-extensions uninstall cuotas-ia@local`.

## Datos y privacidad

Cada minuto se vuelven a leer los archivos locales. El botón **Actualizar** repite esa lectura. Ningún dato se envía por red. El lector procesa archivos que pueden contener conversaciones y solo devuelve cifras y marcas de tiempo al panel.

- Claude Desktop guarda porcentajes en `~/.config/Claude/plan-usage-history.json`. Este formato no incluye horas de reinicio.
- Codex guarda límites y reinicios en `~/.codex/sessions/**/*.jsonl`.
- El gráfico suma tokens registrados localmente durante 30 días en las sesiones de Codex y en `~/.claude/projects/**/*.jsonl`. Es una estimación parcial, no una factura ni el total de la cuenta.

Un asterisco indica datos de hace más de 30 minutos. Una raya indica que falta el dato o ha caducado. Las aplicaciones deben generar sus propios registros en el nuevo equipo. Otros formatos o rutas, incluidos algunos paquetes aislados, pueden impedir la lectura.

## Contribuciones

Para probar el lector con datos sintéticos ejecuta `python3 test_reader.py`. Al comunicar fallos, incluye la versión de GNOME y evita adjuntar registros personales.

Proyecto independiente bajo [GPL-3.0-or-later](LICENSE).
