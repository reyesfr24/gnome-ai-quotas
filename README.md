![Cuotas de IA para GNOME. Vista simulada del panel con el 81 % consumido en Claude y el 46 % en Codex.](docs/portada-nord.png)

<p align="center">
  <img alt="GNOME Shell 46" src="https://img.shields.io/badge/GNOME_Shell-46-8566C2?style=flat-square">
  <img alt="Python 3.11 o posterior" src="https://img.shields.io/badge/Python-3.11%2B-447BB0?style=flat-square">
  <a href="LICENSE"><img alt="GPL 3.0 o posterior" src="https://img.shields.io/badge/Licencia-GPL_3.0%2B-E68B65?style=flat-square"></a>
</p>

<p align="center"><em>Vista simulada con datos de ejemplo.</em></p>

**¿Qué porcentaje de tu cuota has consumido?** Pulsa los porcentajes al principio del grupo de iconos de la derecha para comparar Claude y Codex. Selecciona **5 horas** o **Semanal** para decidir qué periodo se queda visible al cerrar el panel.

## Instalación rápida

Probada en Ubuntu 24.04 con **GNOME Shell 46**. Comprueba tu versión con `gnome-shell --version`. Necesitas Git, `gnome-extensions` y Python 3.11 o posterior en `/usr/bin/python3`. La extensión solo declara compatibilidad con GNOME 46.

**1. Descarga e instala** desde una terminal sin usar `sudo`.

```sh
git clone https://github.com/reyesfr24/gnome-ai-quotas.git
cd gnome-ai-quotas
python3 build.py
gnome-extensions install cuotas-ia@local.shell-extension.zip
```

**2. Cierra la sesión del escritorio y vuelve a entrar.** Después activa la extensión.

```sh
gnome-extensions enable cuotas-ia@local
```

## Cómo leer el panel

| Indicador | Qué muestra |
| --- | --- |
| Anillo exterior y cifra central | Porcentaje consumido del periodo elegido en la barra. |
| Anillo interior | Cuota consumida del otro periodo. |
| Reinicio en | Tiempo hasta que se renueve el límite, si la aplicación lo registra. |
| Gráfico de 30 días | Tokens locales de Claude en coral y de Codex en el color de texto del tema. |

> [!TIP]
> Un asterisco indica que la lectura tiene más de 30 minutos. Una raya indica que el dato falta o ha caducado. **Actualizar** vuelve a leer los archivos locales al instante.

## Privacidad y mantenimiento

La extensión funciona en local. Cada minuto procesa registros que pueden contener conversaciones y devuelve al panel solo cifras y marcas de tiempo. No envía datos por red ni pide claves de API.

<details>
<summary><strong>¿De dónde salen los datos y por qué puede faltar una cuota?</strong></summary>

- Claude Desktop guarda porcentajes en `~/.config/Claude/plan-usage-history.json`. Este formato no incluye horas de reinicio.
- Codex guarda límites y reinicios en `~/.codex/sessions/**/*.jsonl`.
- El gráfico suma los tokens registrados en las sesiones locales de Codex y en `~/.claude/projects/**/*.jsonl`. Es una estimación parcial y puede diferir del total de la cuenta.

En un equipo nuevo, abre las aplicaciones y úsalas para generar registros. Si cambia el formato o la ubicación de los archivos, la extensión puede dejar de leerlos.

</details>

<details>
<summary><strong>Actualizar o desinstalar</strong></summary>

Para actualizar, ejecuta estos comandos desde el repositorio y vuelve a iniciar la sesión del escritorio.

```sh
git pull --ff-only
python3 build.py
gnome-extensions install --force cuotas-ia@local.shell-extension.zip
```

Para quitar la extensión, ejecuta `gnome-extensions uninstall cuotas-ia@local`.

</details>

## Contribuir

Ejecuta `python3 test_reader.py` para probar el lector con datos sintéticos. Si [comunicas un fallo](https://github.com/reyesfr24/gnome-ai-quotas/issues), incluye la versión de GNOME y evita adjuntar registros personales.

Proyecto independiente bajo [GPL-3.0-or-later](LICENSE).
