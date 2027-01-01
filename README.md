<p align="center">
  <img src="images/header.svg" alt="BHC Cards HA - Bosch Home Connect cards for Home Assistant" width="420">
</p>

<p align="center">
  <strong>Home Assistant cards for Bosch and Siemens appliances,<br>
  with live status, program picker and controls.</strong>
</p>

<p align="center">
  <a href="https://github.com/fabioscarparo/bosch-homeconnect-cards/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/fabioscarparo/bosch-homeconnect-cards?label=Release&color=5CC300"></a>
  <a href="https://hacs.xyz/"><img alt="HACS Default" src="https://img.shields.io/badge/HACS-Default-41BDF5?logo=homeassistantcommunitystore&logoColor=fff"></a>
  <a href="https://www.home-assistant.io/"><img alt="Home Assistant 2024.8+" src="https://img.shields.io/badge/Home_Assistant-2024.8%2B-18BCF2?logo=homeassistant&logoColor=fff"></a>
  <a href="https://developer.mozilla.org/docs/Web/JavaScript"><img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=000"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/License-MIT-333"></a>
</p>

Lovelace cards for **Bosch** and **Siemens** appliances connected through
[Home Connect Local](https://github.com/chris-mc1/homeconnect_local_hass),
the integration that talks to the appliances directly on your network.

There is one card for each type of appliance:

- **Washer** - program, temperature, spin speed and options, remaining
  time, and the energy and water of the last cycle and month by month
- **Dryer** - program, drying level, wrinkle guard and options, remaining
  time and phase, condensate and lint filter reminders
- **Dishwasher** - program and options, delayed start, salt and rinse aid
- **Oven** - heating mode, temperature, duration, automatic recipes,
  kitchen timer and cooking hints such as "time to turn the food",
  microwave included
- **Induction hob** - a live map of the cooking zones with power level,
  timer and residual heat, flex zones included, and the kitchen timer
- **Hood** - fan speed, delayed shut-off and interval, light and
  brightness, grease filter
- **Coffee machine** - beverage, strength, quantity, milk and aroma,
  double cup, water tank, drip tray and care reminders
- **Fridge and freezer** - temperature of each compartment, super cooling
  and freezing, eco and vacation, interior light, door and temperature
  alarms, water filter

Pick the appliance and the card does the rest: **no entity ids to type**,
and renamed entities keep working.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/wall-dark.svg">
  <img alt="Washer, dryer, dishwasher, oven, microwave, induction hob, hood and coffee machine cards on a Home Assistant dashboard, with demo data" src="images/wall-light.svg">
</picture>

---

## Installation

### Requirements

- **Home Assistant 2024.8** or later, with [HACS](https://hacs.xyz)
  installed
- The **Home Connect Local** integration (`homeconnect_ws`), with your
  appliances already set up: either the original by
  [chris-mc1](https://github.com/chris-mc1/homeconnect_local_hass) or the
  fork by [vemboy200](https://github.com/vemboy200/homeconnect_local_hass),
  see [Compatibility](#compatibility)

> [!IMPORTANT]
> The cards work with Home Connect Local only. The official Home Connect
> integration of Home Assistant creates different entities, so the cards
> can't find them.

### Install with HACS

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=fabioscarparo&repository=bosch-homeconnect-cards&category=plugin)

1. Open **HACS** and search for **Bosch Home Connect Cards**, or select the
   button above.
2. Open it and select **Download**. HACS adds the dashboard resource for you
   and lets you know when a new version is out.
3. Reload the browser.

### Manual installation

1. Copy `bosch-homeconnect-cards.js` into the `www/bosch-homeconnect-cards/`
   folder of your Home Assistant configuration.
2. Go to **Settings → Dashboards → ⋮ → Resources → Add resource**, enter
   `/local/bosch-homeconnect-cards/bosch-homeconnect-cards.js` and choose
   **JavaScript module**. The **Resources** menu shows up with **Advanced
   mode** turned on in your user profile.
3. Reload the browser.

## Adding a card

1. Open a dashboard and select **Edit dashboard** (pencil).
2. Select **Add card** and search for **Home Connect**: you find
   **Home Connect Washer**, **Dryer**, **Dishwasher**, **Oven**,
   **Induction hob**, **Hood**, **Coffee machine** and **Fridge**.
3. Pick the appliance in the visual editor and save. The editor
   preselects the first appliance of the right type.

### If the card shows an error

Right after installing or updating the cards, the companion app can keep
showing the frontend from its cache: the cards are missing from the
picker, or the dashboard shows an error such as *Custom element doesn't
exist: homeconnect-washer-card*. Reset the app's frontend cache, then
reopen the app:

- **Android:** **Settings → Companion app → Troubleshooting → Reset
  frontend cache**
- **iOS:** **Settings → Companion app → Debugging → Clear web view cache**

In a browser, a hard reload is enough: **Ctrl+Shift+R**, or
**Cmd+Shift+R** on macOS.

### Configuration

```yaml
type: custom:homeconnect-washer-card
device_id: 0123456789abcdef0123456789abcdef
name: Washer               # optional: defaults to the device name
icon: mdi:washing-machine  # optional
color: blue                # optional: a Home Assistant color name or any CSS color
hide_hero: false           # optional: compact view, without the dial
hide_settings: false       # optional: hide the device settings button
show_when_off: false       # optional: keep the controls in sight when the appliance is off
show_temperature: false    # optional, washer: the temperature in the header while a program runs
show_forecast: false       # optional, washer, dryer and dishwasher: the energy and water forecast
show_today: false          # optional, washer, dryer and dishwasher: today's running time
show_done_alert: false     # optional, washer, dryer and dishwasher: a reminder after the end
confirm_stop: false        # optional: ask before stopping a program
```

| Card | Type | Default color |
|---|---|---|
| Washer | `custom:homeconnect-washer-card` | `blue` |
| Dryer | `custom:homeconnect-dryer-card` | `deep-purple` |
| Dishwasher | `custom:homeconnect-dishwasher-card` | `cyan` |
| Oven | `custom:homeconnect-oven-card` | `deep-orange` |
| Induction hob | `custom:homeconnect-hob-card` | `orange` |
| Hood | `custom:homeconnect-hood-card` | `teal` |
| Coffee machine | `custom:homeconnect-coffee-card` | `brown` |
| Fridge and freezer | `custom:homeconnect-fridge-card` | `light-blue` |

The compact view (`hide_hero`) is not available on the hob card, where the
map of the zones is the card itself, and on the hood, coffee machine and
fridge cards, which have no dial.

The ⋮ button opens the device page in the Home Assistant settings.
`hide_settings` hides it, and it's always hidden for users who aren't
administrators, since they can't open that page.

When the appliance is off, the card shrinks to the **Turn on** button. With
`show_when_off` it keeps the dial, the program and the options in sight,
locked until the appliance is on. Some appliances, washers and dryers above
all, stop reporting their program and options when they're off: those can't be
shown. The hood card always keeps its controls.

### Finding the `device_id`

The visual editor fills it in for you. For YAML, go to **Developer tools →
Template** and paste:

```jinja
{% for d in integration_entities('homeconnect_ws') | map('device_id') | unique %}
{{ device_attr(d, 'name') }}: {{ d }}
{% endfor %}
```

It prints one line per appliance:

```text
Washer: 8c1f5e2a9b7d4e3f6a0b1c2d3e4f5a6b
Oven: 4f1c9e0a7b2d4c3e8a6f5b1d2c3e4f50
```

In a browser you can also open the device page: the ID is the last part of
the address, after `/config/devices/device/`.

## The cards

### Washer

The dial shows the remaining time, the progress and the current phase of
the program. Before starting you set up the program like in the Home
Connect app: temperature, spin speed, options such as **SpeedPerfect**,
**Silent** or **Mini**, extra rinses, pre-treatment and soak, stain
treatment and duration, each one only when the program allows it. The card
also shows the recommended load, warns when i-DOS runs low and reminds you
to clean the drum. While the program runs you can pause it,
resume it or stop it, and change what the washer still allows, such as the
spin speed, **i-DOS 2** or **Rinse hold**. The other options turned on stay
in sight, and the card tells you when laundry can still be added.

The **Last cycle** badge shows the energy and water of the last program.
Tap it, or the **Consumption** badge when there's no last cycle, to see the
energy and water of this month, a chart of the last six months, the date
of the last cycle, the average per cycle, this year and the total, from the
Home Assistant statistics.

With `show_today` the **Today** badge, also on the dryer and the
dishwasher, shows how long
the appliance ran since midnight, pauses included, and how often it was
started. The card reads it from the Home Assistant history.

With `show_done_alert` the washer, dryer and dishwasher cards keep a reminder in
sight until the door is opened, another program starts or you tap it away,
for a day at most. A dishwasher that opens its door to dry ends it too.

With `confirm_stop` a program stops only after **Stop** and then
**Really stop?** within three seconds.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/washer-dark.svg">
  <img alt="Washer card: off, disconnected, ready, options, stain picker, remote start off, running, paused, foam alert, finished, consumption and compact view" src="images/washer-light.svg">
</picture>

### Dryer

The same dial as the washer, with the phase of the program: drying,
cooling down, wrinkle guard. Before starting you choose the program, the
**drying level** from iron dry to extra dry, the **wrinkle guard** and how
long it lasts, options such as **Gentle**, **Half load** and
**SpeedPerfect**, the duration of the time programs and the delayed start.
While it runs, the drying level and the options turned on stay in sight,
and you can change the wrinkle guard if the dryer allows it. The card
reminds you to empty the condensate container, clean the lint filter and
refill the refresher.

The energy of the last cycle and the consumption sheet show up only on
dryers that report their energy: the Bosch WRB247C0IT behind these images
doesn't.

Programs downloaded from the Home Connect app, such as Jeans, have a code
that Home Connect Local doesn't know yet
([vemboy200/homeconnect_local_hass#230](https://github.com/vemboy200/homeconnect_local_hass/issues/230)):
when one is chosen in the app, the card shows **Program chosen in the app**
with its estimated time, but can't start it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/dryer-dark.svg">
  <img alt="Dryer card: off, ready, options, drying level picker, time program, running, cooling down, cleaning reminders, finished, program picker and compact view" src="images/dryer-light.svg">
</picture>

### Dishwasher

Same dial as the washer, plus **delayed start**: set the delay, and the
start button turns into **Start in 2:30 h**. Salt and rinse aid are always
in sight, with an alert when they run out. The card also warns about
AquaStop, draining, water pressure and spray arm problems, and reminds you
of the machine care and the filters.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/dishwasher-dark.svg">
  <img alt="Dishwasher card: off, ready, door open, delayed start, running, salt empty, finished, program picker and compact view" src="images/dishwasher-light.svg">
</picture>

### Oven

The dial works like the thermostat card: the arc is the target
temperature, the dot is the current one, and the minus and plus buttons
change it in steps of 5 °C. The program list is grouped into heating modes, automatic
programs, recommended dishes and cleaning, with a search field. Controls
follow the program: weight and level for automatic recipes, pyrolysis
level for cleaning, duration and delayed start for heating modes. The
duration can also be changed while a heating mode runs, if the oven counts
it from the start.

Ovens with a microwave list the microwave power levels in their own
group. With one of them the dial counts time instead of temperature: the
duration before the start, in steps of 10 seconds up to a minute, 30
seconds up to five and then minutes, and the time left while it runs. A
microwave doesn't count that time down, so the card works it out from the
progress.

With a meat probe plugged in, a badge shows its temperature. Programs that
cook by core temperature let you set it before the start, and the badge
then shows it next to the current one.

The kitchen timer has its own row: set it with minus and plus, in steps of
a minute up to 10, five minutes up to an hour and then a quarter of an
hour, and start it with the play button. While it runs it counts down to
the second and the cross cancels it. When it ends, the card says so.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/oven-dark.svg">
  <img alt="Oven card: off, ready, preheating, insert food, cooking, automatic recipe, finished, microwave, microwave running, kitchen timer, program picker and compact view" src="images/oven-light.svg">
</picture>

### Induction hob

A map of the hob with every cooking zone: power level, timer and residual
heat at a glance, and the **flex zone** drawn as one surface when it is in
use. 80 and 90 cm hobs with a large zone in the middle, such as the Bosch
PXV875DV1E and the Neff T69YYV4C0, get their own map. Select a zone to see its details. Zones are
switched on and adjusted at the hob itself: no version of Home Connect
Local can control them. The kitchen timer works as on the oven card.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/hob-dark.svg">
  <img alt="Induction hob card: off, residual heat, cooking, flex zone with the kitchen timer, zone details, an 80 cm hob cooking and with its flex zone, and a 90 cm hob with both flex zones" src="images/hob-light.svg">
</picture>

### Hood

A row of buttons sets the fan speed, from off to the highest one: the
card numbers the speeds, as the integration doesn't tell which ones are
intensive. **Delayed shut-off** and **Interval** start with one tap, and
while they run the card shows when the fan stops or how long it runs and
pauses. The light has its own row: the round button turns it on and off,
the stepper sets the brightness. **Silence mode** and **Boost** show up on
hoods that have them, and the grease filter badge turns orange from 80 %,
with a reminder to clean it when it's full.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/hood-dark.svg">
  <img alt="Hood card: off, venting, intensive speed, delayed shut-off, interval, light only and grease filter full" src="images/hood-light.svg">
</picture>

### Coffee machine

Pick the beverage from the list, grouped into the classics, the **Coffee
World**, your favourites and the care programs, with a search field. The
card shows only the settings of that beverage: strength, quantity, milk
share, aroma, size or water temperature, and **Double cup**. A favourite
keeps its own settings, so they can't be changed from the card. While a
beverage is made the card shows what the machine is doing, such as
grinding or frothing the milk, and lets you stop it. The water tank and
the drip tray are always in sight, and the card tells you when to refill
the beans, descale or clean the machine, with each step of a care program.

From version 2.0.0b7 the fork by vemboy200 shows the favourites with
their names and leaves out the empty ones; before, they show as
**Favourite 1** to **Favourite 30**.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/coffee-dark.svg">
  <img alt="Coffee machine card: off, espresso, milk drink, hot water, favourite, brewing, water and beans to refill, cleaning and beverage picker" src="images/coffee-light.svg">
</picture>

### Fridge and freezer

One row per compartment sets its temperature; chillers with modes also show
mode and humidity. Below are the interior light, the dispenser and the modes
the appliance has, such as super cooling, super freezing, eco and vacation.
The card warns about a door left open, a compartment that is too warm and a
water filter to replace. It has not been tried on a real appliance yet.

## Compatibility

The cards work with both versions of Home Connect Local, and adapt to what
each one provides. The two versions name some entities differently, and
the fork by vemboy200 reports states in lower case, shares one entity name
across the hob zones and handles delayed start on its own: the cards take
care of all of it, also after migrating from one to the other.

| | chris-mc1 (1.0.6) | vemboy200 fork (1.9, 2.0 beta) |
|---|---|---|
| Washer, dryer, dishwasher, oven, hob status | Yes | Yes |
| Programs, options, start, pause, stop | Yes | Yes |
| Delayed start | "Start in" number, started through `homeconnect_ws.start_program` | "Delay start" select in 1.9, number in minutes from 2.0.0b1, applied by the Start button |
| Washer temperature, spin speed, extra rinse, stains, recommended load | Yes | Yes |
| Washer Mini, pre-treatment and soak | No | From 2.0.0b1 |
| Dryer drying level, wrinkle guard, condensate and lint filter | Yes | Yes |
| Energy and water of the last cycle | No | From 2.0.0b1 |
| Consumption by month | No | From 2.0.0b1 |
| Oven light | No | Yes |
| Oven hints and weight | No | From 2.0.0b1 |
| Kitchen timer on ovens and hobs | Yes | Yes |
| Hob zone control | No | No |
| Hood speeds, programs, light and grease filter | Yes | Yes |
| Hood Boost | Switch | Preset of the fan |
| Coffee machine beverages, settings, start and stop | Yes | Yes |
| Favourites by name | When known at setup | When known at setup, always from 2.0.0b7 |
| Confirm the end of a program, on washers that wait for it | No | From 2.0.0b7 |
| Washer and hob problem alerts | No | From 2.0.0b7 |
| Alert for the problem that stops the appliance, such as AquaStop | No | From 2.0.0b1 |

## Optional features

Some parts of the cards appear only when the integration provides the
entities they need. A few of those entities start disabled: Home Assistant
asks integrations to disable by default what few people need, to keep the
device pages tidy and the database small.

| Feature | Entities | Disabled by default |
|---|---|---|
| Energy and water of the last cycle | Last program energy and water consumption | No |
| Consumption by month | Total energy and water consumption, recorded in the Home Assistant statistics | No |
| Date of the last cycle | Start count, on the vemboy200 fork | Yes |
| Average per cycle | Completed count | Yes |
| Oven hints such as "time to turn the food" | The oven event sensors | No |
| Foam alert on the washer | Foam detection | Yes, on new installs of the vemboy200 fork from 2.0.0b1 |
| i-DOS running low | i-DOS fill level | No |
| Reminder to clean the drum | Drum clean reminder | No |
| i-DOS defect and open tray | The i-DOS problem sensors | Yes |
| Dishwasher reminders for machine care and filters | The dishwasher reminder sensors | No |
| Dishwasher alerts for AquaStop, draining, water pressure, voltage and spray arms | The dishwasher problem sensors | Yes |
| Drying finished, cool-down and more dryer cleaning reminders | The dryer events proposed to the vemboy200 fork in [#229](https://github.com/vemboy200/homeconnect_local_hass/pull/229) | No |
| Hint when remote control is off | Remote control active, on the vemboy200 fork | Yes |
| Hint when the appliance is in use from its own controls | Local control active, on the vemboy200 fork | Yes |
| Hint when remote start is off | Remote start allowed | With chris-mc1 |
| Washer alerts for a power cut, missing warm water and a blocked circulation pump | The washer problem sensors, on the vemboy200 fork from 2.0.0b7 | Yes |
| Hob alerts for overheating, the operating time limit and the supply voltage | The hob problem sensors, on the vemboy200 fork from 2.0.0b7 | Yes |
| Alert for any other problem that stops the appliance, such as a blocked drain pump | Problem, on the vemboy200 fork from 2.0.0b1 | No |

### Enabling a disabled entity

1. Go to **Settings → Devices & services → Home Connect Local** and open
   the appliance.
2. In the **Diagnostic** section, show the entities that are hidden.
3. Select the entity, open its settings with the gear icon, turn on
   **Enabled** and select **Update**.
4. Wait about 30 seconds: Home Assistant reloads the integration, and the
   entity shows as unavailable until then.

Statistics only start when the entity is enabled: the average per cycle,
for example, counts the cycles from then on.

> [!TIP]
> Bosch and Siemens appliances accept a remote start only after you turn on
> **Remote Start** at the appliance itself. The card can tell you so only
> through the **Remote start allowed** entity, which Home Connect Local by
> chris-mc1 disables by default: enable it as described above. Without it,
> when the appliance doesn't accept a start the card disables **Start** and
> suggests what to check.

## Language support

| Language | Supported |
|---|---|
| English | ✅ |
| Italian | ✅ |
| German | ✅ |
| Slovak | ✅ |
| Dutch | ✅ |
| French | ✅ |
| Czech | ✅ |
| Serbian (Cyrillic) | ✅ |
| Serbian (Latin) | ✅ |

Labels, states, program names and the visual editor follow the language of
each user's profile, with English for any other language. Program names ship
with the cards, because the integration doesn't translate all of them. A few
texts come from the integration as they are, such as the phase of a wash, and
follow its own translations.

### Help translate

The texts of the cards are in the [translations](translations) folder, one
file per language:

- **A new language**: copy [`en.json`](translations/en.json) and translate
  the values, leaving the keys as they are.
- **A fix**: change the file of your language.

Keep the words in braces, such as `{t}` or `{n}`: the card fills them in.
For programs and options, use the names the Home Connect app shows in your
language. If your brand names a program its own way, add it with the brand
before the key, such as `neff:intensivpower`. Then send the file with the
[Translation form](https://github.com/fabioscarparo/bosch-homeconnect-cards/issues/new?template=translation.yml),
or open a pull request.

## How it works

The cards are a single JavaScript file, with no build step and no
dependencies.

### Entities found by device

The cards never ask for entity ids. They read the entity registry, keep the
entities of the selected appliance and recognize each one by its
translation key. Renamed entities keep working, and entities left behind by
older versions of the integration are ignored.

### Actions

Every control calls a standard Home Assistant action, so what happens is
easy to follow in the logbook and in automations:

| Control | Action |
|---|---|
| Program, levels, washer temperature and spin speed, drying level and wrinkle guard | `select.select_option` |
| Oven temperature, duration, weight | `number.set_value`, sent after a short pause so repeated taps add up |
| Kitchen timer | `number.set_value` when you press start, 0 to cancel |
| Delayed start | `select.select_option` or `number.set_value` on the vemboy200 fork. With chris-mc1, `number.set_value` and then `homeconnect_ws.start_program` to start |
| Options, power, oven light | `switch.toggle`, or `light.toggle` when the light is a light entity |
| Start, pause, resume, stop | `button.press` |

## Contributing

### A card for another appliance

Cards for washer-dryers or fridges are
welcome, but they can't be built without data from a real appliance. If you
own one, three things are enough to get it started:

- **The diagnostics of the appliance**: they describe every feature the
  appliance has, with its programs, options and allowed values
- **The list of its entities and their states**, captured with the script
  below at a few moments: off, ready with a program selected, while a
  program runs and when it has finished
- **What you'd like to see and do from the card**: the information you
  check most and the controls you use every day. Screenshots of the
  official Home Connect app are welcome too

Then open an issue with the
[New appliance card](https://github.com/fabioscarparo/bosch-homeconnect-cards/issues/new?template=new_appliance.yml)
form and attach the files.

> [!WARNING]
> Never attach the ZIP file of the Home Connect Profile Downloader: it
> contains the encryption keys of your appliances.

### Downloading the diagnostics

Go to **Settings → Devices & services → Home Connect Local**, open the
appliance, then **⋮ → Download diagnostics**. Home Assistant removes the
encryption keys, the MAC address and the serial number from the file.

### Capturing entities and states

1. Some entities of the appliance are disabled by default. To include them,
   open the device page, select **+N entities not shown**, then enable them
   and wait a minute.
2. Open Home Assistant in a browser on a computer and open the console:
   **Cmd+Option+J** on macOS, **Ctrl+Shift+J** on Windows and Linux.
   Chrome may ask you to type `allow pasting` first.
3. Paste this script and press **Enter**:

   ```js
   (async () => {
     const hass = document.querySelector("home-assistant").hass;
     // Which integration: the original by chris-mc1 or the vemboy200 fork, and its version
     const manifest = await hass
       .callWS({ type: "manifest/get", integration: "homeconnect_ws" })
       .catch(() => null);
     const appliances = {};
     for (const entry of Object.values(hass.entities)) {
       if (entry.platform !== "homeconnect_ws") continue;
       // The IP addresses stay out of the file
       if (/^sensor_ipv[46]_address$/.test(entry.translation_key)) continue;
       const device = hass.devices[entry.device_id] || {};
       const stateObj = hass.states[entry.entity_id];
       const { friendly_name, ...attributes } = stateObj?.attributes || {};
       const appliance = (appliances[entry.device_id] ||= {
         model: device.model,
         model_id: device.model_id,
         manufacturer: device.manufacturer,
         entities: [],
       });
       appliance.entities.push({
         domain: entry.entity_id.split(".")[0],
         key: entry.translation_key,
         category: entry.entity_category ?? null,
         state: stateObj?.state ?? null,
         attributes,
       });
     }
     const data = {
       ha_version: hass.config.version,
       integration: manifest && {
         version: manifest.version,
         documentation: manifest.documentation,
         codeowners: manifest.codeowners,
       },
       captured_at: new Date().toISOString(),
       appliances: Object.values(appliances),
     };
     const link = document.createElement("a");
     link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: "application/json" }));
     link.download = `homeconnect-entities-${Date.now()}.json`;
     link.click();
     return `${data.appliances.length} appliances exported`;
   })();
   ```

4. The browser downloads a `homeconnect-entities-….json` file. Repeat at
   each moment you want to capture: every run creates a new file.

The file says which integration and version you use. For each entity it
holds its domain, key, category, state and attributes. Entity names and ids,
rooms, device ids and IP addresses are left out.

## Disclaimer

This is a community project, not affiliated with or endorsed by BSH
Hausgeräte GmbH, Bosch or Siemens. Home Connect is a trademark of BSH.

## License

MIT, see [LICENSE](LICENSE).
