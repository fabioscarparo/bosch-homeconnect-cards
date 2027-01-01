/*
 * Bosch Home Connect cards for Home Assistant
 * https://github.com/fabioscarparo/bosch-homeconnect-cards
 *
 * Five Lovelace cards for the appliances of the Home Connect Local
 * integration (homeconnect_ws): washer, dryer, dishwasher, oven and induction hob.
 * Entities are looked up from the device by their translation_key,
 * so the cards keep working when entity_ids are renamed.
 *
 * MIT License - Copyright (c) 2026 Fabio Scarparo
 */

const VERSION = "0.14.0";
const DOMAIN = "homeconnect_ws";
const UNAVAILABLE = new Set(["unavailable", "unknown"]);

const KINDS = {
  washer: {
    tag: "homeconnect-washer-card",
    models: ["Washer", "WasherDryer"],
    icon: "mdi:washing-machine",
    programIcon: "mdi:tshirt-crew-outline",
    color: "blue",
  },
  dryer: {
    tag: "homeconnect-dryer-card",
    models: ["Dryer"],
    icon: "mdi:tumble-dryer",
    programIcon: "mdi:tshirt-crew-outline",
    color: "deep-purple",
  },
  dishwasher: {
    tag: "homeconnect-dishwasher-card",
    models: ["Dishwasher"],
    icon: "mdi:dishwasher",
    programIcon: "mdi:silverware-fork-knife",
    color: "cyan",
  },
  oven: {
    tag: "homeconnect-oven-card",
    models: ["Oven"],
    icon: "mdi:stove",
    programIcon: "mdi:chef-hat",
    color: "deep-orange",
  },
  hob: {
    tag: "homeconnect-hob-card",
    models: ["Hob"],
    icon: "mdi:pot-steam-outline",
    programIcon: "mdi:pot-steam-outline",
    color: "orange",
  },
  hood: {
    tag: "homeconnect-hood-card",
    models: ["Hood"],
    icon: "mdi:fan",
    programIcon: "mdi:fan",
    color: "teal",
  },
  coffee: {
    tag: "homeconnect-coffee-card",
    models: ["CoffeeMaker"],
    icon: "mdi:coffee-maker-outline",
    programIcon: "mdi:coffee",
    color: "brown",
  },
  fridge: {
    tag: "homeconnect-fridge-card",
    models: ["FridgeFreezer", "Refrigerator", "Freezer", "Fridge", "WineCooler"],
    icon: "mdi:fridge-outline",
    programIcon: "mdi:fridge-outline",
    color: "light-blue",
  },
};

// ---------------------------------------------------------------------------
// Strings
// ---------------------------------------------------------------------------

// The languages of the cards, English for any other one. Serbian has both scripts:
// "sr" is Cyrillic, "sr-Latn" is Latin
function cardLang(language) {
  const code = String(language || "en").toLowerCase();
  if (code === "sr-latn" || code.startsWith("sr-latn-")) return "sr-Latn";
  return ["it", "de", "sk", "nl", "fr", "cs", "sr"].find((lang) => code.startsWith(lang)) || "en";
}

const STRINGS = {
  it: {
    op: {
      Inactive: "Inattivo",
      Ready: "Pronto",
      DelayedStart: "Avvio programmato",
      Run: "In funzione",
      Pause: "In pausa",
      ActionRequired: "Azione richiesta",
      Finished: "Terminato",
      Error: "Errore",
      Aborting: "Interruzione in corso",
    },
    off: "Spento",
    offline: "Non connesso",
    offline_hint: "L'elettrodomestico non è raggiungibile in rete",
    program: "Programma",
    choose_program: "Scegli un programma",
    search: "Cerca un programma",
    no_results: "Nessun programma trovato",
    start: "Avvia",
    start_delayed: "Avvia tra {t}",
    pause: "Pausa",
    resume: "Riprendi",
    stop: "Interrompi",
    acknowledge: "Conferma la fine",
    power_on: "Accendi",
    power: "Accensione",
    settings: "Impostazioni del dispositivo",
    estimated: "Durata stimata",
    remaining: "Rimanente",
    starts_in: "Avvio tra",
    ends_at: "Fine alle {t}",
    finished_at: "Terminato alle {t}",
    elapsed: "Trascorso",
    end: "Fine",
    duration: "Durata",
    delay: "Avvio ritardato",
    none: "No",
    temperature: "Temperatura",
    current: "Attuale {v}",
    weight: "Peso",
    level: "Livello",
    pyrolysis_level: "Livello pirolisi",
    probe: "Sonda",
    probe_target: "Temperatura al cuore",
    today: "Oggi",
    stop_confirm: "Confermi lo stop?",
    done_waiting: "Finito alle {t}: sportello non ancora aperto",
    starts_one: "{n} avvio",
    starts_few: "{n} avvii",
    starts_other: "{n} avvii",
    preheating: "Preriscaldamento",
    last_cycle: "Ultimo ciclo",
    usage: "Consumi",
    energy: "Energia",
    water: "Acqua",
    this_month: "Questo mese",
    since: "Dal {d}",
    last_months: "Ultimi 6 mesi",
    this_year: "Quest'anno",
    per_cycle: "Media per ciclo",
    total: "Totale",
    usage_none: "Le statistiche compaiono dopo il primo ciclo registrato da Home Assistant",
    usage_error: "Non è stato possibile leggere le statistiche di Home Assistant",
    forecast_energy: "Energia (relativa)",
    forecast_water: "Acqua (relativa)",
    salt: "Sale",
    rinse_aid: "Brillantante",
    supply: { empty: "Esaurito", nearly_empty: "Quasi finito", full: "OK" },
    door: { open: "Porta aperta", closed: "Porta chiusa", locked: "Porta bloccata", ajar: "Porta socchiusa" },
    spin: "Centrifuga",
    spin_off: "Senza centrifuga",
    cold: "Fredda",
    rpm: "{n} giri/min",
    rinse_plus: "Extra risciacquo",
    pretreatment: "Pretrattamento",
    pretreatment_values: { prewash: "Prelavaggio", handsoak: "Ammollo" },
    soak_temperature: "Temperatura ammollo",
    soak_duration: "Durata ammollo",
    steam_intensity: "Intensità vapore",
    intensity: { middle: "Media", high: "Alta" },
    multiple_soak: "Ammollo multiplo",
    stains: "Antimacchie",
    load_recommendation: "Carico consigliato",
    laundry_load: "Carico",
    drying_target: "Livello di asciugatura",
    drying_targets: {
      irondry: "Stiratura con ferro",
      gentledry: "Leggermente umido",
      cupboarddry: "Asciugatura normale",
      cupboarddryplus: "Asciugatura normale plus",
      extradry: "Asciugatura extra",
    },
    wrinkle_guard: "Antipiega",
    wrinkle_duration: "Durata antipiega",
    app_program: "Programma scelto nell'app",
    refresher: "Refresher",
    refresher_values: { shirt1: "1 camicia", shirt5: "5 camicie", business: "Business" },
    wash_spin: "Centrifuga del lavaggio",
    alert: {
      foam: "Rilevata troppa schiuma",
      aborted: "Programma interrotto",
      insert_food: "Inserisci il cibo nel forno",
      turn_food: "È il momento di girare il cibo",
      preheat_done: "Preriscaldamento terminato",
      temp_high: "Temperatura del forno troppo alta",
      confirm: "Conferma l'operazione sull'elettrodomestico",
      open_door: "Apri la porta",
      close_door: "Chiudi la porta",
      power_outage: "È mancata la corrente: controlla il programma",
      warm_water: "Manca l'acqua calda",
      pump_blocked: "La pompa di ricircolo è bloccata",
      hob_overheated: "Il piano cottura si è surriscaldato",
      hob_electronics_hot: "L'elettronica del piano cottura è troppo calda",
      hob_time_limit: "Una zona si è spenta dopo il tempo massimo",
      hob_voltage: "Problema con la tensione di alimentazione",
      finished: "Programma terminato",
      timer_done: "Contaminuti scaduto",
      salt: "Ricarica il sale",
      rinse_aid: "Ricarica il brillantante",
      reload: "Puoi aggiungere capi: metti in pausa e apri la porta",
      reload_now: "Puoi aprire la porta e aggiungere capi",
      error: "L'elettrodomestico segnala un errore",
      drying_done: "Asciugatura terminata",
      condensate: "Svuota il serbatoio della condensa",
      lint_filter: "Pulisci il filtro lanugine",
      self_cleaning: "Pulisci il modulo autopulente",
      easyclean: "Pulisci il filtro EasyClean",
      refresher: "Ricarica il refresher",
      care_cycle: "È consigliato un ciclo di cura",
      evaporator: "L'evaporatore è ghiacciato",
      aqua_stop: "AquaStop intervenuto: chiudi il rubinetto e controlla perdite",
      drain_blocked: "La pompa di scarico è bloccata",
      draining: "Impossibile scaricare l'acqua",
      water_pressure: "Pressione dell'acqua insufficiente",
      low_voltage: "Tensione di alimentazione troppo bassa",
      calcified: "La resistenza è incrostata di calcare",
      arm_blocked: "Un braccio irroratore è bloccato",
      arm_missing: "Un braccio irroratore non è montato",
      arm_error: "Errore del braccio irroratore",
      care: "È consigliata la cura della lavastoviglie",
      care_filter: "Sono consigliate la cura della lavastoviglie e la pulizia dei filtri",
      smart_filter: "Pulisci il filtro",
      check_filter: "Controlla il sistema filtrante",
      idos1_low: "Riempi il contenitore i-DOS 1",
      idos2_low: "Riempi il contenitore i-DOS 2",
      idos_defect: "Il sistema i-DOS è guasto",
      idos_tray: "Chiudi il cassetto i-DOS",
      drum_clean: "È consigliata la pulizia del cestello",
    },
    hint_remote_start: "Avvio remoto non attivo: attivalo sull'elettrodomestico per avviare da qui",
    hint_close_door: "Chiudi la porta per avviare il programma",
    hint_start_unavailable:
      "Al momento l'elettrodomestico non accetta l'avvio. Controlla, per esempio, che la porta sia chiusa e l'avvio remoto attivo",
    hint_pick_starts: "Scegli un programma per avviare il forno",
    hint_remote_off: "Controllo remoto non attivo",
    hint_local: "In uso dai comandi dell'elettrodomestico",
    child_lock: "Blocco bambini",
    zones: {
      FrontLeft: "Anteriore sinistra",
      Left: "Sinistra flex",
      RearLeft: "Posteriore sinistra",
      RearRight: "Posteriore destra",
      Right: "Destra flex",
      FrontRight: "Anteriore destra",
      Center: "Centrale",
    },
    zone_mode: { off: "Spenta", active: "Accesa", residual: "Calore residuo", unselectable: "Non selezionabile" },
    zones_all_off: "Tutte le zone spente",
    power_level: "Livello di potenza",
    keep_warm: "Caldo",
    timer: "Timer",
    zone_start: "Accendi zona",
    zone_stop: "Spegni zona",
    zone_note: "Funziona solo con il piano acceso e il controllo remoto attivo",
    zone_unsupported: "Le zone si accendono e si regolano dal piano cottura",
    groups: {
      favorite: "Preferiti",
      heatingmode: "Modalità di cottura",
      microwave: "Microonde",
      dish_automatic: "Programmi automatici",
      dish_recommendation: "Ricette consigliate",
      cleaning: "Pulizia",
      subsequentmode: "Dopo la cottura",
      other: "Programmi",
      beverage: "Classici",
      coffeeworld: "Coffee World",
      cleaningmodes: "Cura",
    },
    favorite: "Preferito {n}",
    microwave_power: "Microonde {w} W",
    microwave_max: "Microonde max",
    kitchen_timer: "Contaminuti",
    kitchen_timer_start: "Avvia il contaminuti",
    kitchen_timer_cancel: "Annulla il contaminuti",
    phase: {
      None: "",
      PreRinse: "Prelavaggio",
      MainWash: "Lavaggio",
      FinalRinse: "Risciacquo finale",
      Drying: "Asciugatura",
      // Dryer
      NoPhase: "",
      DetectingLoad: "Rilevamento del carico",
      Heating: "Riscaldamento",
      CoolingDown: "Raffreddamento",
      AdditionalCoolingDown: "Raffreddamento aggiuntivo",
      GuardingWrinkle: "Antipiega",
      IronDryReached: "Stiratura con ferro",
      GentlyDryReached: "Leggermente umido",
      CupboardDryReached: "Asciugatura normale",
      CupboardDryPlusReached: "Asciugatura normale plus",
      ExtraDryReached: "Asciugatura extra",
      SlightlyDampReached: "Leggermente umido",
      CleaningHeatExchanger: "Pulizia dello scambiatore di calore",
      LaundryRefreshing: "Rinfrescamento",
    },
    fridge: {
      fridge: "Frigo",
      freezer: "Congelatore",
      chiller: "Zona fresca",
      chiller_left: "Zona fresca sinistra",
      chiller_right: "Zona fresca destra",
      mode: "Modalità",
      humidity: "Umidità",
      dispenser: "Erogatore",
      door_alarm: "{zone}: porta aperta da troppo tempo",
      temp_alarm: "{zone}: temperatura troppo alta",
      filter_full: "Sostituisci il filtro dell'acqua",
      filter_soon: "Il filtro dell'acqua è quasi esaurito",
      water_expired: "L'acqua nell'erogatore è vecchia: erogane un po'",
      ice_expired: "Il ghiaccio è vecchio: svuota il contenitore",
      ice_empty: "Il contenitore del ghiaccio è vuoto",
      water_filter: "Filtro acqua",
      defrost: "Sbrinamento",
      sabbath: "Modalità Sabbath",
    },
    hood: {
      speed: "Velocità {n}",
      speeds: "Velocità",
      light_on: "Luce accesa",
      grease_filter: "Filtro grassi",
      carbon_filter: "Filtro ai carboni",
      clean_grease_filter: "Pulisci il filtro grassi",
      change_carbon_filter: "Sostituisci il filtro ai carboni",
      interval_times: "{on} acceso, {off} spento",
      stops_at: "Si spegne alle {t}",
      light_off: "Spenta",
    },
    coffee: {
      strength: "Intensità",
      quantity: "Quantità",
      milk_ratio: "Quota di latte",
      beverage: "Bevanda",
      aroma: "Aroma",
      size: "Dimensione",
      water_temperature: "Temperatura",
      water: "Acqua",
      tray: "Vaschetta",
      bean_amount_values: {
        mild: "Delicato",
        normal: "Normale",
        strong: "Forte",
        verystrong: "Molto forte",
      },
      aroma_values: {
        fine: "Fine",
        balanced: "Equilibrato",
        distinctive: "Intenso",
      },
      water_values: {
        full: "OK",
        nearly_empty: "Quasi vuoto",
        empty: "Vuoto",
        not_inserted: "Non inserito",
      },
      tray_values: {
        ok: "OK",
        full: "Piena",
        not_inserted: "Non inserita",
      },
      phases: {
        startphase: "Avvio",
        preliminary: "Preparazione",
        brewingunitmovesup: "Preparazione",
        brewingunitmovesdown: "Preparazione",
        grinding: "Macinatura",
        coffeebrewing: "Erogazione del caffè",
        milkfroth: "Schiuma di latte",
        warmmilk: "Latte caldo",
        hotwaterdispensing: "Erogazione dell'acqua",
        rinsephase: "Risciacquo",
        cleanphase: "Pulizia",
        descalephase: "Decalcificazione",
        cleaningmilksystem: "Pulizia del sistema latte",
        beverageaborting: "Interruzione",
      },
      care_steps: {
        empty_drip_tray: "Svuota la vaschetta",
        empty_drip_tray_remove_container: "Svuota la vaschetta e togli il contenitore",
        insert_cleaning_tablet: "Inserisci la pastiglia di pulizia",
        fill_descaler: "Versa il decalcificante nel serbatoio",
        empty_milk_container: "Svuota il contenitore del latte",
        place_container: "Metti un contenitore sotto l'erogatore",
        clean_milk_container: "Pulisci il contenitore del latte",
        rinse_and_fill_water_tank: "Risciacqua e riempi il serbatoio dell'acqua",
      },
      alert: {
        beans: "Riempi il contenitore dei chicchi",
        water_empty: "Riempi il serbatoio dell'acqua",
        water_missing: "Inserisci il serbatoio dell'acqua",
        tray_full: "Svuota la vaschetta",
        tray_missing: "Inserisci la vaschetta",
        brewing_unit_missing: "Inserisci l'unità di infusione",
        outlet_missing: "Inserisci l'erogatore",
        descale_due: "È ora di decalcificare",
        descale_overdue: "La decalcificazione è scaduta",
        descale_blocked: "Decalcifica la macchina per continuare",
        calc_n_clean: "È ora del Calc'n'Clean",
        cleaning: "È ora della pulizia",
        clean_brewing_unit: "Pulisci l'unità di infusione",
        water_filter: "Sostituisci il filtro dell'acqua",
      },
    },
    no_device: "Scegli un elettrodomestico nell'editor della scheda",
    device_missing: "Elettrodomestico non trovato",
    editor: {
      device_id: "Elettrodomestico",
      name: "Nome",
      color: "Colore",
      hide_hero: "Vista compatta",
      hide_settings: "Nascondi le impostazioni del dispositivo",
      show_when_off: "Mostra i controlli anche da spento",
      show_temperature: "Mostra la temperatura di lavaggio",
      show_forecast: "Mostra le previsioni di energia e acqua",
      show_today: "Mostra il riepilogo di oggi",
      confirm_stop: "Chiedi conferma prima dello stop",
      show_done_alert: "Mostra l'avviso di fine programma",
    },
    card: {
      washer: "Lavatrice",
      dryer: "Asciugatrice",
      dishwasher: "Lavastoviglie",
      oven: "Forno",
      hob: "Piano a induzione",
      hood: "Cappa",
      coffee: "Macchina del caffè",
      fridge: "Frigorifero",
      description: "Stato e comandi di un elettrodomestico Bosch Home Connect",
    },
  },
  en: {
    op: {
      Inactive: "Inactive",
      Ready: "Ready",
      DelayedStart: "Delayed start",
      Run: "Running",
      Pause: "Paused",
      ActionRequired: "Action required",
      Finished: "Finished",
      Error: "Error",
      Aborting: "Aborting",
    },
    off: "Off",
    offline: "Disconnected",
    offline_hint: "The appliance can't be reached on the network",
    program: "Program",
    choose_program: "Choose a program",
    search: "Search programs",
    no_results: "No programs found",
    start: "Start",
    start_delayed: "Start in {t}",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    acknowledge: "Confirm the end",
    power_on: "Turn on",
    power: "Power",
    settings: "Device settings",
    estimated: "Estimated duration",
    remaining: "Remaining",
    starts_in: "Starts in",
    ends_at: "Ends at {t}",
    finished_at: "Finished at {t}",
    elapsed: "Elapsed",
    end: "Ends",
    duration: "Duration",
    delay: "Delayed start",
    none: "Off",
    temperature: "Temperature",
    current: "Currently {v}",
    weight: "Weight",
    level: "Level",
    pyrolysis_level: "Pyrolysis level",
    probe: "Probe",
    probe_target: "Core temperature",
    today: "Today",
    stop_confirm: "Really stop?",
    done_waiting: "Finished at {t}: the door hasn't been opened yet",
    starts_one: "{n} start",
    starts_few: "{n} starts",
    starts_other: "{n} starts",
    preheating: "Preheating",
    last_cycle: "Last cycle",
    usage: "Consumption",
    energy: "Energy",
    water: "Water",
    this_month: "This month",
    since: "Since {d}",
    last_months: "Last 6 months",
    this_year: "This year",
    per_cycle: "Average per cycle",
    total: "Total",
    usage_none: "Statistics show up after the first cycle Home Assistant records",
    usage_error: "Couldn't read the Home Assistant statistics",
    forecast_energy: "Energy (relative)",
    forecast_water: "Water (relative)",
    salt: "Salt",
    rinse_aid: "Rinse aid",
    supply: { empty: "Empty", nearly_empty: "Low", full: "OK" },
    door: { open: "Door open", closed: "Door closed", locked: "Door locked", ajar: "Door ajar" },
    spin: "Spin",
    spin_off: "No spin",
    cold: "Cold",
    rpm: "{n} rpm",
    rinse_plus: "Rinse plus",
    pretreatment: "Pre-treatment",
    pretreatment_values: { prewash: "Prewash", handsoak: "Soak" },
    soak_temperature: "Soak temperature",
    soak_duration: "Soak duration",
    steam_intensity: "Steam intensity",
    intensity: { middle: "Medium", high: "High" },
    multiple_soak: "Multiple soak",
    stains: "Stains",
    load_recommendation: "Recommended load",
    laundry_load: "Load",
    drying_target: "Drying level",
    drying_targets: {
      irondry: "Iron dry",
      gentledry: "Gentle dry",
      cupboarddry: "Cupboard dry",
      cupboarddryplus: "Cupboard dry plus",
      extradry: "Extra dry",
    },
    wrinkle_guard: "Wrinkle guard",
    wrinkle_duration: "Wrinkle guard duration",
    app_program: "Program chosen in the app",
    refresher: "Refresher",
    refresher_values: { shirt1: "1 shirt", shirt5: "5 shirts", business: "Business" },
    wash_spin: "Wash spin speed",
    alert: {
      foam: "Too much foam detected",
      aborted: "Program aborted",
      insert_food: "Put the food in the oven",
      turn_food: "Time to turn the food",
      preheat_done: "Preheating finished",
      temp_high: "Oven temperature too high",
      confirm: "Confirm the action on the appliance",
      open_door: "Open the door",
      close_door: "Close the door",
      power_outage: "There was a power cut: check the program",
      warm_water: "No warm water supply",
      pump_blocked: "The circulation pump is blocked",
      hob_overheated: "The hob has overheated",
      hob_electronics_hot: "The hob's electronics are too hot",
      hob_time_limit: "A zone switched off after its maximum time",
      hob_voltage: "Problem with the supply voltage",
      finished: "Program finished",
      timer_done: "Kitchen timer finished",
      salt: "Refill the salt",
      rinse_aid: "Refill the rinse aid",
      reload: "You can add laundry: pause and open the door",
      reload_now: "You can open the door and add laundry",
      error: "The appliance reports an error",
      drying_done: "Drying finished",
      condensate: "Empty the condensate container",
      lint_filter: "Clean the lint filter",
      self_cleaning: "Clean the self-cleaning module",
      easyclean: "Clean the EasyClean filter",
      refresher: "Refill the refresher",
      care_cycle: "A care cycle is recommended",
      evaporator: "The evaporator is frozen",
      aqua_stop: "AquaStop was triggered: turn off the tap and check for leaks",
      drain_blocked: "The drain pump is blocked",
      draining: "The water can't be drained",
      water_pressure: "The water pressure is too low",
      low_voltage: "The supply voltage is too low",
      calcified: "The water heater is scaled up",
      arm_blocked: "A spray arm is blocked",
      arm_missing: "A spray arm is not mounted",
      arm_error: "Problem with the spray arm",
      care: "Machine care is recommended",
      care_filter: "Machine care and filter cleaning are recommended",
      smart_filter: "Clean the filter",
      check_filter: "Check the filter system",
      idos1_low: "Refill i-DOS 1",
      idos2_low: "Refill i-DOS 2",
      idos_defect: "The i-DOS unit is defective",
      idos_tray: "Close the i-DOS tray",
      drum_clean: "Drum cleaning is recommended",
    },
    hint_remote_start: "Remote start is off: turn it on at the appliance to start from here",
    hint_close_door: "Close the door to start the program",
    hint_start_unavailable:
      "The appliance doesn't accept a start right now. Check, for example, that the door is closed and remote start is on",
    hint_pick_starts: "Choose a program to start the oven",
    hint_remote_off: "Remote control is not active",
    hint_local: "In use from the appliance controls",
    child_lock: "Child lock",
    zones: {
      FrontLeft: "Front left",
      Left: "Left flex",
      RearLeft: "Rear left",
      RearRight: "Rear right",
      Right: "Right flex",
      FrontRight: "Front right",
      Center: "Center",
    },
    zone_mode: { off: "Off", active: "On", residual: "Residual heat", unselectable: "Not selectable" },
    zones_all_off: "All zones are off",
    power_level: "Power level",
    keep_warm: "Warm",
    timer: "Timer",
    zone_start: "Turn zone on",
    zone_stop: "Turn zone off",
    zone_note: "Works only with the hob on and remote control active",
    zone_unsupported: "Zones are switched on and adjusted at the hob",
    groups: {
      favorite: "Favorites",
      heatingmode: "Heating modes",
      microwave: "Microwave",
      dish_automatic: "Automatic programs",
      dish_recommendation: "Recommended dishes",
      cleaning: "Cleaning",
      subsequentmode: "After cooking",
      other: "Programs",
      beverage: "Classics",
      coffeeworld: "Coffee World",
      cleaningmodes: "Care",
    },
    favorite: "Favorite {n}",
    microwave_power: "Microwave {w} W",
    microwave_max: "Microwave max",
    kitchen_timer: "Kitchen timer",
    kitchen_timer_start: "Start the kitchen timer",
    kitchen_timer_cancel: "Cancel the kitchen timer",
    phase: {
      None: "",
      PreRinse: "Pre-rinse",
      MainWash: "Main wash",
      FinalRinse: "Final rinse",
      Drying: "Drying",
      // Dryer
      NoPhase: "",
      DetectingLoad: "Detecting the load",
      Heating: "Heating",
      CoolingDown: "Cooling down",
      AdditionalCoolingDown: "Extra cooling down",
      GuardingWrinkle: "Wrinkle guard",
      IronDryReached: "Iron dry",
      GentlyDryReached: "Gentle dry",
      CupboardDryReached: "Cupboard dry",
      CupboardDryPlusReached: "Cupboard dry plus",
      ExtraDryReached: "Extra dry",
      SlightlyDampReached: "Slightly damp",
      CleaningHeatExchanger: "Cleaning the heat exchanger",
      LaundryRefreshing: "Refreshing",
    },
    fridge: {
      fridge: "Fridge",
      freezer: "Freezer",
      chiller: "Chiller",
      chiller_left: "Left chiller",
      chiller_right: "Right chiller",
      mode: "Mode",
      humidity: "Humidity",
      dispenser: "Dispenser",
      door_alarm: "{zone}: the door has been open too long",
      temp_alarm: "{zone}: the temperature is too high",
      filter_full: "Replace the water filter",
      filter_soon: "The water filter is almost used up",
      water_expired: "The water in the dispenser is old: draw some off",
      ice_expired: "The ice is old: empty the container",
      ice_empty: "The ice container is empty",
      water_filter: "Water filter",
      defrost: "Defrosting",
      sabbath: "Sabbath mode",
    },
    hood: {
      speed: "Speed {n}",
      speeds: "Speed",
      light_on: "Light on",
      grease_filter: "Grease filter",
      carbon_filter: "Carbon filter",
      clean_grease_filter: "Clean the grease filter",
      change_carbon_filter: "Replace the carbon filter",
      interval_times: "{on} on, {off} off",
      stops_at: "Turns off at {t}",
      light_off: "Off",
    },
    coffee: {
      strength: "Strength",
      quantity: "Quantity",
      milk_ratio: "Milk",
      beverage: "Beverage",
      aroma: "Aroma",
      size: "Size",
      water_temperature: "Temperature",
      water: "Water",
      tray: "Drip tray",
      bean_amount_values: {
        mild: "Mild",
        normal: "Normal",
        strong: "Strong",
        verystrong: "Very strong",
      },
      aroma_values: {
        fine: "Fine",
        balanced: "Balanced",
        distinctive: "Distinctive",
      },
      water_values: {
        full: "OK",
        nearly_empty: "Low",
        empty: "Empty",
        not_inserted: "Not inserted",
      },
      tray_values: {
        ok: "OK",
        full: "Full",
        not_inserted: "Not inserted",
      },
      phases: {
        startphase: "Starting",
        preliminary: "Getting ready",
        brewingunitmovesup: "Getting ready",
        brewingunitmovesdown: "Getting ready",
        grinding: "Grinding",
        coffeebrewing: "Brewing the coffee",
        milkfroth: "Frothing the milk",
        warmmilk: "Warming the milk",
        hotwaterdispensing: "Pouring hot water",
        rinsephase: "Rinsing",
        cleanphase: "Cleaning",
        descalephase: "Descaling",
        cleaningmilksystem: "Cleaning the milk system",
        beverageaborting: "Stopping",
      },
      care_steps: {
        empty_drip_tray: "Empty the drip tray",
        empty_drip_tray_remove_container: "Empty the drip tray and remove the container",
        insert_cleaning_tablet: "Insert the cleaning tablet",
        fill_descaler: "Pour the descaler into the water tank",
        empty_milk_container: "Empty the milk container",
        place_container: "Place a container under the outlet",
        clean_milk_container: "Clean the milk container",
        rinse_and_fill_water_tank: "Rinse and fill the water tank",
      },
      alert: {
        beans: "Refill the bean container",
        water_empty: "Fill the water tank",
        water_missing: "Insert the water tank",
        tray_full: "Empty the drip tray",
        tray_missing: "Insert the drip tray",
        brewing_unit_missing: "Insert the brewing unit",
        outlet_missing: "Insert the coffee outlet",
        descale_due: "Time to descale",
        descale_overdue: "Descaling is overdue",
        descale_blocked: "Descale the machine to go on",
        calc_n_clean: "Time for Calc'n'Clean",
        cleaning: "Time to clean the machine",
        clean_brewing_unit: "Clean the brewing unit",
        water_filter: "Replace the water filter",
      },
    },
    no_device: "Choose an appliance in the card editor",
    device_missing: "Appliance not found",
    editor: {
      device_id: "Appliance",
      name: "Name",
      color: "Color",
      hide_hero: "Compact view",
      hide_settings: "Hide the device settings",
      show_when_off: "Show the controls when off",
      show_temperature: "Show the wash temperature",
      show_forecast: "Show the energy and water forecast",
      show_today: "Show today's running time",
      confirm_stop: "Ask before stopping",
      show_done_alert: "Show the finished reminder",
    },
    card: {
      washer: "Washer",
      dryer: "Dryer",
      dishwasher: "Dishwasher",
      oven: "Oven",
      hob: "Induction hob",
      hood: "Hood",
      coffee: "Coffee machine",
      fridge: "Fridge",
      description: "Status and controls for a Bosch Home Connect appliance",
    },
  },
  de: {
    op: {
      Inactive: "Inaktiv",
      Ready: "Bereit",
      DelayedStart: "Startzeitvorwahl",
      Run: "Läuft",
      Pause: "Pausiert",
      ActionRequired: "Aktion erforderlich",
      Finished: "Beendet",
      Error: "Fehler",
      Aborting: "Wird abgebrochen",
    },
    off: "Aus",
    offline: "Nicht verbunden",
    offline_hint: "Das Gerät ist im Netzwerk nicht erreichbar",
    program: "Programm",
    choose_program: "Programm wählen",
    search: "Programme suchen",
    no_results: "Keine Programme gefunden",
    start: "Starten",
    start_delayed: "Start in {t}",
    pause: "Pause",
    resume: "Fortsetzen",
    stop: "Stopp",
    acknowledge: "Ende bestätigen",
    power_on: "Einschalten",
    power: "Ein/Aus",
    settings: "Geräteeinstellungen",
    estimated: "Geschätzte Dauer",
    remaining: "Verbleibend",
    starts_in: "Start in",
    ends_at: "Ende um {t}",
    finished_at: "Beendet um {t}",
    elapsed: "Vergangen",
    end: "Ende",
    duration: "Dauer",
    delay: "Startzeitvorwahl",
    none: "Aus",
    temperature: "Temperatur",
    current: "Aktuell {v}",
    weight: "Gewicht",
    level: "Stufe",
    pyrolysis_level: "Pyrolyse-Stufe",
    probe: "Fleisch",
    probe_target: "Kerntemperatur",
    today: "Heute",
    stop_confirm: "Wirklich stoppen?",
    done_waiting: "Fertig seit {t}: Tür noch nicht geöffnet",
    starts_one: "{n} Start",
    starts_few: "{n} Starts",
    starts_other: "{n} Starts",
    preheating: "Vorheizen",
    last_cycle: "Letztes Programm",
    usage: "Verbrauch",
    energy: "Energie",
    water: "Wasser",
    this_month: "Dieser Monat",
    since: "Seit {d}",
    last_months: "Letzte 6 Monate",
    this_year: "Dieses Jahr",
    per_cycle: "Durchschnitt pro Programm",
    total: "Gesamt",
    usage_none: "Die Statistiken erscheinen nach dem ersten Programm, das Home Assistant aufzeichnet",
    usage_error: "Die Statistiken von Home Assistant konnten nicht gelesen werden",
    forecast_energy: "Energie (relativ)",
    forecast_water: "Wasser (relativ)",
    salt: "Salz",
    rinse_aid: "Klarspüler",
    supply: { empty: "Leer", nearly_empty: "Fast leer", full: "OK" },
    door: { open: "Tür offen", closed: "Tür geschlossen", locked: "Tür verriegelt", ajar: "Tür angelehnt" },
    spin: "Schleudern",
    spin_off: "Ohne Schleudern",
    cold: "Kalt",
    rpm: "{n} U/min",
    rinse_plus: "Spülen Plus",
    pretreatment: "Vorbehandlung",
    pretreatment_values: { prewash: "Vorwäsche", handsoak: "Einweichen" },
    soak_temperature: "Einweichtemperatur",
    soak_duration: "Einweichdauer",
    steam_intensity: "Dampfintensität",
    intensity: { middle: "Mittel", high: "Hoch" },
    multiple_soak: "Mehrfach-Einweichen",
    stains: "Flecken",
    load_recommendation: "Empfohlene Beladung",
    laundry_load: "Beladung",
    drying_target: "Trocknungsgrad",
    drying_targets: {
      irondry: "Bügeltrocken",
      gentledry: "Schonend trocken",
      cupboarddry: "Schranktrocken",
      cupboarddryplus: "Schranktrocken plus",
      extradry: "Extratrocken",
    },
    wrinkle_guard: "Knitterschutz",
    wrinkle_duration: "Knitterschutz-Dauer",
    app_program: "In der App gewähltes Programm",
    refresher: "Refresher",
    refresher_values: { shirt1: "1 Hemd", shirt5: "5 Hemden", business: "Business" },
    wash_spin: "Schleuderdrehzahl der Wäsche",
    alert: {
      foam: "Zu viel Schaum erkannt",
      aborted: "Programm abgebrochen",
      insert_food: "Jetzt das Gargut einschieben",
      turn_food: "Jetzt das Gargut wenden",
      preheat_done: "Vorheizen beendet",
      temp_high: "Garraumtemperatur zu hoch",
      confirm: "Bestätige die Aktion am Gerät",
      open_door: "Öffne die Tür",
      close_door: "Schließe die Tür",
      power_outage: "Es gab einen Stromausfall: Programm prüfen",
      warm_water: "Kein Warmwasser",
      pump_blocked: "Die Umwälzpumpe ist blockiert",
      hob_overheated: "Das Kochfeld ist überhitzt",
      hob_electronics_hot: "Die Elektronik des Kochfelds ist zu heiß",
      hob_time_limit: "Eine Kochzone wurde nach der maximalen Betriebszeit ausgeschaltet",
      hob_voltage: "Problem mit der Versorgungsspannung",
      finished: "Programm beendet",
      timer_done: "Kurzzeitwecker abgelaufen",
      salt: "Salz nachfüllen",
      rinse_aid: "Klarspüler nachfüllen",
      reload: "Wäsche nachlegen möglich: pausiere und öffne die Tür",
      reload_now: "Du kannst die Tür öffnen und Wäsche nachlegen",
      error: "Das Gerät meldet einen Fehler",
      drying_done: "Trocknen beendet",
      condensate: "Kondensatbehälter leeren",
      lint_filter: "Flusensieb reinigen",
      self_cleaning: "Selbstreinigungsmodul reinigen",
      easyclean: "EasyClean-Filter reinigen",
      refresher: "Refresher nachfüllen",
      care_cycle: "Ein Pflegeprogramm wird empfohlen",
      evaporator: "Der Verdampfer ist vereist",
      aqua_stop: "AquaStop ausgelöst: Wasserhahn schließen und auf Lecks prüfen",
      drain_blocked: "Die Ablaufpumpe ist blockiert",
      draining: "Das Wasser kann nicht abgepumpt werden",
      water_pressure: "Der Wasserdruck ist zu niedrig",
      low_voltage: "Die Versorgungsspannung ist zu niedrig",
      calcified: "Der Durchlauferhitzer ist verkalkt",
      arm_blocked: "Ein Sprüharm ist blockiert",
      arm_missing: "Ein Sprüharm ist nicht montiert",
      arm_error: "Problem mit dem Sprüharm",
      care: "Maschinenpflege empfohlen",
      care_filter: "Maschinenpflege und Filterreinigung empfohlen",
      smart_filter: "Filter reinigen",
      check_filter: "Filtersystem prüfen",
      idos1_low: "i-DOS 1 nachfüllen",
      idos2_low: "i-DOS 2 nachfüllen",
      idos_defect: "Die i-DOS-Einheit ist defekt",
      idos_tray: "i-DOS-Schublade schließen",
      drum_clean: "Trommelreinigung empfohlen",
    },
    hint_remote_start: "Fernstart ist aus: Schalte ihn am Gerät ein, um hier zu starten",
    hint_close_door: "Schließe die Tür, um das Programm zu starten",
    hint_start_unavailable:
      "Das Gerät nimmt gerade keinen Start an. Prüfe zum Beispiel, ob die Tür geschlossen und Fernstart eingeschaltet ist",
    hint_pick_starts: "Wähle ein Programm, um den Backofen zu starten",
    hint_remote_off: "Fernsteuerung ist nicht aktiv",
    hint_local: "Wird gerade am Gerät bedient",
    child_lock: "Kindersicherung",
    zones: {
      FrontLeft: "Vorne links",
      Left: "Flex links",
      RearLeft: "Hinten links",
      RearRight: "Hinten rechts",
      Right: "Flex rechts",
      FrontRight: "Vorne rechts",
      Center: "Mitte",
    },
    zone_mode: { off: "Aus", active: "An", residual: "Restwärme", unselectable: "Nicht wählbar" },
    zones_all_off: "Alle Kochzonen sind aus",
    power_level: "Leistungsstufe",
    keep_warm: "Warm",
    timer: "Timer",
    zone_start: "Kochzone einschalten",
    zone_stop: "Kochzone ausschalten",
    zone_note: "Funktioniert nur bei eingeschaltetem Kochfeld und aktiver Fernsteuerung",
    zone_unsupported: "Kochzonen werden am Kochfeld eingeschaltet und eingestellt",
    groups: {
      favorite: "Favoriten",
      heatingmode: "Heizarten",
      microwave: "Mikrowelle",
      dish_automatic: "Automatikprogramme",
      dish_recommendation: "Empfohlene Gerichte",
      cleaning: "Reinigung",
      subsequentmode: "Nach dem Garen",
      other: "Programme",
      beverage: "Klassiker",
      coffeeworld: "Coffee World",
      cleaningmodes: "Pflege",
    },
    favorite: "Favorit {n}",
    microwave_power: "Mikrowelle {w} W",
    microwave_max: "Mikrowelle max",
    kitchen_timer: "Kurzzeitwecker",
    kitchen_timer_start: "Kurzzeitwecker starten",
    kitchen_timer_cancel: "Kurzzeitwecker abbrechen",
    phase: {
      None: "",
      PreRinse: "Vorspülen",
      MainWash: "Reinigen",
      FinalRinse: "Klarspülen",
      Drying: "Trocknen",
      // Dryer
      NoPhase: "",
      DetectingLoad: "Beladungserkennung",
      Heating: "Aufheizen",
      CoolingDown: "Abkühlen",
      AdditionalCoolingDown: "Zusätzliches Abkühlen",
      GuardingWrinkle: "Knitterschutz",
      IronDryReached: "Bügeltrocken",
      GentlyDryReached: "Schonend trocken",
      CupboardDryReached: "Schranktrocken",
      CupboardDryPlusReached: "Schranktrocken plus",
      ExtraDryReached: "Extratrocken",
      SlightlyDampReached: "Leicht feucht",
      CleaningHeatExchanger: "Wärmetauscher reinigen",
      LaundryRefreshing: "Auffrischen",
    },
    fridge: {
      fridge: "Kühlteil",
      freezer: "Gefrierteil",
      chiller: "Frischezone",
      chiller_left: "Frischezone links",
      chiller_right: "Frischezone rechts",
      mode: "Modus",
      humidity: "Feuchtigkeit",
      dispenser: "Spender",
      door_alarm: "{zone}: Tür zu lange offen",
      temp_alarm: "{zone}: Temperatur zu hoch",
      filter_full: "Wasserfilter wechseln",
      filter_soon: "Wasserfilter bald wechseln",
      water_expired: "Wasser im Spender ist alt: etwas ablaufen lassen",
      ice_expired: "Eis ist alt: Behälter leeren",
      ice_empty: "Eisbehälter ist leer",
      water_filter: "Wasserfilter",
      defrost: "Abtauen",
      sabbath: "Sabbatmodus",
    },
    hood: {
      speed: "Stufe {n}",
      speeds: "Lüfterstufe",
      light_on: "Licht an",
      grease_filter: "Fettfilter",
      carbon_filter: "Aktivkohlefilter",
      clean_grease_filter: "Fettfilter reinigen",
      change_carbon_filter: "Aktivkohlefilter wechseln",
      interval_times: "{on} an, {off} aus",
      stops_at: "Schaltet um {t} ab",
      light_off: "Aus",
    },
    coffee: {
      strength: "Kaffeestärke",
      quantity: "Füllmenge",
      milk_ratio: "Milchanteil",
      beverage: "Getränk",
      aroma: "Aroma",
      size: "Größe",
      water_temperature: "Temperatur",
      water: "Wasser",
      tray: "Tropfschale",
      bean_amount_values: {
        mild: "Mild",
        normal: "Normal",
        strong: "Stark",
        verystrong: "Sehr stark",
      },
      aroma_values: {
        fine: "Fein",
        balanced: "Ausgewogen",
        distinctive: "Markant",
      },
      water_values: {
        full: "OK",
        nearly_empty: "Fast leer",
        empty: "Leer",
        not_inserted: "Nicht eingesetzt",
      },
      tray_values: {
        ok: "OK",
        full: "Voll",
        not_inserted: "Nicht eingesetzt",
      },
      phases: {
        startphase: "Start",
        preliminary: "Vorbereitung",
        brewingunitmovesup: "Vorbereitung",
        brewingunitmovesdown: "Vorbereitung",
        grinding: "Mahlen",
        coffeebrewing: "Kaffeeausgabe",
        milkfroth: "Milchschaum",
        warmmilk: "Warme Milch",
        hotwaterdispensing: "Heißwasserausgabe",
        rinsephase: "Spülen",
        cleanphase: "Reinigen",
        descalephase: "Entkalken",
        cleaningmilksystem: "Reinigung des Milchsystems",
        beverageaborting: "Abbruch",
      },
      care_steps: {
        empty_drip_tray: "Tropfschale leeren",
        empty_drip_tray_remove_container: "Tropfschale leeren und Behälter entnehmen",
        insert_cleaning_tablet: "Reinigungstablette einlegen",
        fill_descaler: "Entkalker in den Wassertank füllen",
        empty_milk_container: "Milchbehälter leeren",
        place_container: "Behälter unter den Auslauf stellen",
        clean_milk_container: "Milchbehälter reinigen",
        rinse_and_fill_water_tank: "Wassertank ausspülen und füllen",
      },
      alert: {
        beans: "Bohnenbehälter auffüllen",
        water_empty: "Wassertank füllen",
        water_missing: "Wassertank einsetzen",
        tray_full: "Tropfschale leeren",
        tray_missing: "Tropfschale einsetzen",
        brewing_unit_missing: "Brüheinheit einsetzen",
        outlet_missing: "Kaffeeauslauf einsetzen",
        descale_due: "Entkalken fällig",
        descale_overdue: "Entkalken überfällig",
        descale_blocked: "Gerät entkalken, um fortzufahren",
        calc_n_clean: "Calc'n'Clean fällig",
        cleaning: "Reinigung fällig",
        clean_brewing_unit: "Brüheinheit reinigen",
        water_filter: "Wasserfilter wechseln",
      },
    },
    no_device: "Wähle im Karteneditor ein Gerät",
    device_missing: "Gerät nicht gefunden",
    editor: {
      device_id: "Gerät",
      name: "Name",
      color: "Farbe",
      hide_hero: "Kompakte Ansicht",
      hide_settings: "Geräteeinstellungen ausblenden",
      show_when_off: "Bedienelemente auch im ausgeschalteten Zustand anzeigen",
      show_temperature: "Waschtemperatur anzeigen",
      show_forecast: "Energie- und Wasserprognose anzeigen",
      show_today: "Laufzeit von heute anzeigen",
      confirm_stop: "Vor dem Stoppen nachfragen",
      show_done_alert: "Fertig-Hinweis anzeigen",
    },
    card: {
      washer: "Waschmaschine",
      dryer: "Trockner",
      dishwasher: "Geschirrspüler",
      oven: "Backofen",
      hob: "Induktionskochfeld",
      hood: "Dunstabzugshaube",
      coffee: "Kaffeevollautomat",
      fridge: "Kühlschrank",
      description: "Status und Bedienung eines Bosch Home Connect Geräts",
    },
  },
  sk: {
    op: {
      Inactive: "Nečinné",
      Ready: "Pripravené",
      DelayedStart: "Odložený štart",
      Run: "Prebieha program",
      Pause: "Pozastavené",
      ActionRequired: "Vyžaduje sa zásah",
      Finished: "Dokončené",
      Error: "Chyba",
      Aborting: "Zastavovanie",
    },
    off: "Vypnuté",
    offline: "Odpojené",
    offline_hint: "Spotrebič nie je dostupný v sieti",
    program: "Program",
    choose_program: "Vybrať program",
    search: "Hľadať programy",
    no_results: "Nenašli sa žiadne programy",
    start: "Spustiť",
    start_delayed: "Spustiť za {t}",
    pause: "Pozastaviť",
    resume: "Pokračovať",
    stop: "Zastaviť",
    acknowledge: "Potvrdiť koniec",
    power_on: "Zapnúť",
    power: "Napájanie",
    settings: "Nastavenia spotrebiča",
    estimated: "Odhadované trvanie",
    remaining: "Zostáva",
    starts_in: "Spustí sa o",
    ends_at: "Skončí o {t}",
    finished_at: "Dokončené o {t}",
    elapsed: "Uplynulo",
    end: "Koniec",
    duration: "Trvanie",
    delay: "Odložený štart",
    none: "Vypnuté",
    temperature: "Teplota",
    current: "Aktuálne {v}",
    weight: "Hmotnosť",
    level: "Úroveň",
    pyrolysis_level: "Stupeň pyrolýzy",
    probe: "Sonda",
    probe_target: "Teplota jadra",
    today: "Dnes",
    stop_confirm: "Naozaj zastaviť?",
    done_waiting: "Hotovo o {t}: dvierka ešte neboli otvorené",
    starts_one: "{n} štart",
    starts_few: "{n} štarty",
    starts_other: "{n} štartov",
    preheating: "Predhrievanie",
    last_cycle: "Posledný cyklus",
    usage: "Spotreba",
    energy: "Energia",
    water: "Voda",
    this_month: "Tento mesiac",
    since: "Od {d}",
    last_months: "Posledných 6 mesiacov",
    this_year: "Tento rok",
    per_cycle: "Priemer na cyklus",
    total: "Celkom",
    usage_none: "Štatistiky sa zobrazia po prvom cykle zaznamenanom v Home Assistante",
    usage_error: "Nepodarilo sa načítať štatistiky Home Assistanta",
    forecast_energy: "Energia (relatívne)",
    forecast_water: "Voda (relatívne)",
    salt: "Soľ",
    rinse_aid: "Leštidlo",
    supply: { empty: "Prázdne", nearly_empty: "Nízka hladina", full: "V poriadku" },
    door: { open: "Dvierka otvorené", closed: "Dvierka zatvorené", locked: "Dvierka uzamknuté", ajar: "Dvierka pootvorené" },
    spin: "Odstreďovanie",
    spin_off: "Bez odstreďovania",
    cold: "Studená",
    rpm: "{n} ot./min",
    rinse_plus: "Prídavné plákanie",
    pretreatment: "Predbežná úprava",
    pretreatment_values: { prewash: "Predpieranie", handsoak: "Namáčanie" },
    soak_temperature: "Teplota namáčania",
    soak_duration: "Trvanie namáčania",
    steam_intensity: "Intenzita pary",
    intensity: { middle: "Stredná", high: "Vysoká" },
    multiple_soak: "Viacnásobné namáčanie",
    stains: "Škvrny",
    load_recommendation: "Odporúčaná náplň",
    laundry_load: "Náplň",
    drying_target: "Stupeň sušenia",
    drying_targets: {
      irondry: "Na žehlenie",
      gentledry: "Šetrné sušenie",
      cupboarddry: "Do skrine",
      cupboarddryplus: "Do skrine plus",
      extradry: "Extra suché",
    },
    wrinkle_guard: "Ochrana proti pokrčeniu",
    wrinkle_duration: "Trvanie ochrany proti pokrčeniu",
    app_program: "Program vybraný v aplikácii",
    refresher: "Osvieženie",
    refresher_values: { shirt1: "1 košeľa", shirt5: "5 košieľ", business: "Business" },
    wash_spin: "Otáčky odstreďovania",
    alert: {
      foam: "Zistené nadmerné penenie",
      aborted: "Program bol prerušený",
      insert_food: "Vložte jedlo do rúry",
      turn_food: "Je čas obrátiť jedlo",
      preheat_done: "Predhrievanie dokončené",
      temp_high: "Teplota rúry je príliš vysoká",
      confirm: "Potvrďte úkon na spotrebiči",
      open_door: "Otvorte dvierka",
      close_door: "Zatvorte dvierka",
      power_outage: "Nastal výpadok prúdu: skontrolujte program",
      warm_water: "Chýba teplá voda",
      pump_blocked: "Obehové čerpadlo je zablokované",
      hob_overheated: "Varná doska sa prehriala",
      hob_electronics_hot: "Elektronika varnej dosky je príliš horúca",
      hob_time_limit: "Varná zóna sa vypla po maximálnom čase",
      hob_voltage: "Problém s napájacím napätím",
      finished: "Program dokončený",
      timer_done: "Minútka uplynula",
      salt: "Doplňte soľ",
      rinse_aid: "Doplňte leštidlo",
      reload: "Môžete pridať bielizeň: pozastavte program a otvorte dvierka",
      reload_now: "Môžete otvoriť dvierka a pridať bielizeň",
      error: "Spotrebič hlási chybu",
      drying_done: "Sušenie dokončené",
      condensate: "Vyprázdnite nádobu na kondenzát",
      lint_filter: "Vyčistite filter na vlákna",
      self_cleaning: "Vyčistite samočistiacu jednotku",
      easyclean: "Vyčistite filter EasyClean",
      refresher: "Doplňte prostriedok na osvieženie",
      care_cycle: "Odporúča sa program údržby",
      evaporator: "Výparník je zamrznutý",
      aqua_stop: "Zasiahol AquaStop: zatvorte kohútik a skontrolujte úniky",
      drain_blocked: "Vypúšťacie čerpadlo je zablokované",
      draining: "Vodu nie je možné vypustiť",
      water_pressure: "Tlak vody je príliš nízky",
      low_voltage: "Napájacie napätie je príliš nízke",
      calcified: "Ohrievač vody je zanesený vodným kameňom",
      arm_blocked: "Ostrekovacie rameno je zablokované",
      arm_missing: "Ostrekovacie rameno nie je namontované",
      arm_error: "Problém s ostrekovacím ramenom",
      care: "Odporúča sa údržba umývačky",
      care_filter: "Odporúča sa údržba umývačky a čistenie filtrov",
      smart_filter: "Vyčistite filter",
      check_filter: "Skontrolujte filtračný systém",
      idos1_low: "Doplňte i-DOS 1",
      idos2_low: "Doplňte i-DOS 2",
      idos_defect: "Jednotka i-DOS je chybná",
      idos_tray: "Zatvorte zásuvku i-DOS",
      drum_clean: "Odporúča sa čistenie bubna",
    },
    hint_remote_start: "Diaľkový štart je vypnutý. Ak chcete spustiť program odtiaľto, povoľte ho na spotrebiči",
    hint_close_door: "Pred spustením programu zatvorte dvierka",
    hint_start_unavailable:
      "Spotrebič teraz neumožňuje spustenie. Skontrolujte napríklad zatvorenie dvierok a povolenie diaľkového štartu",
    hint_pick_starts: "Vyberte program a rúra sa spustí",
    hint_remote_off: "Diaľkové ovládanie nie je aktívne",
    hint_local: "Spotrebič sa ovláda priamo na zariadení",
    child_lock: "Detský zámok",
    zones: {
      FrontLeft: "Vpredu vľavo",
      Left: "Ľavá flexibilná zóna",
      RearLeft: "Vzadu vľavo",
      RearRight: "Vzadu vpravo",
      Right: "Pravá flexibilná zóna",
      FrontRight: "Vpredu vpravo",
      Center: "Stred",
    },
    zone_mode: { off: "Vypnuté", active: "Zapnuté", residual: "Zvyškové teplo", unselectable: "Nedá sa vybrať" },
    zones_all_off: "Všetky zóny sú vypnuté",
    power_level: "Stupeň výkonu",
    keep_warm: "Udržiavanie teploty",
    timer: "Časovač",
    zone_start: "Zapnúť zónu",
    zone_stop: "Vypnúť zónu",
    zone_note: "Funguje len pri zapnutej varnej doske a aktívnom diaľkovom ovládaní",
    zone_unsupported: "Varné zóny sa zapínajú a nastavujú priamo na varnej doske",
    groups: {
      favorite: "Obľúbené",
      heatingmode: "Režimy ohrevu",
      microwave: "Mikrovlny",
      dish_automatic: "Automatické programy",
      dish_recommendation: "Odporúčané jedlá",
      cleaning: "Čistenie",
      subsequentmode: "Po varení",
      other: "Programy",
      beverage: "Klasika",
      coffeeworld: "Coffee World",
      cleaningmodes: "Starostlivosť",
    },
    favorite: "Obľúbené {n}",
    microwave_power: "Mikrovlny {w} W",
    microwave_max: "Mikrovlny max",
    kitchen_timer: "Minútka",
    kitchen_timer_start: "Spustiť minútku",
    kitchen_timer_cancel: "Zrušiť minútku",
    phase: {
      None: "",
      PreRinse: "Predoplach",
      MainWash: "Hlavné umývanie",
      FinalRinse: "Záverečný oplach",
      Drying: "Sušenie",
      // Dryer
      NoPhase: "",
      DetectingLoad: "Rozpoznávanie náplne",
      Heating: "Ohrev",
      CoolingDown: "Chladenie",
      AdditionalCoolingDown: "Dodatočné chladenie",
      GuardingWrinkle: "Ochrana proti pokrčeniu",
      IronDryReached: "Dosiahnutý stupeň na žehlenie",
      GentlyDryReached: "Dosiahnuté šetrné sušenie",
      CupboardDryReached: "Dosiahnutý stupeň do skrine",
      CupboardDryPlusReached: "Dosiahnutý stupeň do skrine plus",
      ExtraDryReached: "Dosiahnutý stupeň extra suché",
      SlightlyDampReached: "Mierne vlhká bielizeň",
      CleaningHeatExchanger: "Čistenie výmenníka tepla",
      LaundryRefreshing: "Osviežovanie bielizne",
    },
    fridge: {
      fridge: "Chladnička",
      freezer: "Mraznička",
      chiller: "Zóna čerstvosti",
      chiller_left: "Ľavá zóna čerstvosti",
      chiller_right: "Pravá zóna čerstvosti",
      mode: "Režim",
      humidity: "Vlhkosť",
      dispenser: "Dávkovač",
      door_alarm: "{zone}: dvierka sú otvorené príliš dlho",
      temp_alarm: "{zone}: teplota je príliš vysoká",
      filter_full: "Vymeňte vodný filter",
      filter_soon: "Vodný filter je takmer vyčerpaný",
      water_expired: "Voda v dávkovači je stará: časť odpustite",
      ice_expired: "Ľad je starý: vyprázdnite nádobu",
      ice_empty: "Nádoba na ľad je prázdna",
      water_filter: "Vodný filter",
      defrost: "Odmrazovanie",
      sabbath: "Sabatný režim",
    },
    hood: {
      speed: "Rýchlosť {n}",
      speeds: "Rýchlosť",
      light_on: "Svetlo zapnuté",
      grease_filter: "Tukový filter",
      carbon_filter: "Uhlíkový filter",
      clean_grease_filter: "Vyčistite tukový filter",
      change_carbon_filter: "Vymeňte uhlíkový filter",
      interval_times: "{on} zapnuté, {off} vypnuté",
      stops_at: "Vypne sa o {t}",
      light_off: "Vypnuté",
    },
    coffee: {
      strength: "Intenzita",
      quantity: "Množstvo",
      milk_ratio: "Podiel mlieka",
      beverage: "Nápoj",
      aroma: "Aróma",
      size: "Veľkosť",
      water_temperature: "Teplota",
      water: "Voda",
      tray: "Odkvapkávacia miska",
      bean_amount_values: {
        mild: "Jemná",
        normal: "Normálna",
        strong: "Silná",
        verystrong: "Veľmi silná",
      },
      aroma_values: {
        fine: "Jemná",
        balanced: "Vyvážená",
        distinctive: "Výrazná",
      },
      water_values: {
        full: "OK",
        nearly_empty: "Takmer prázdna",
        empty: "Prázdna",
        not_inserted: "Nevložená",
      },
      tray_values: {
        ok: "OK",
        full: "Plná",
        not_inserted: "Nevložená",
      },
      phases: {
        startphase: "Spúšťanie",
        preliminary: "Príprava",
        brewingunitmovesup: "Príprava",
        brewingunitmovesdown: "Príprava",
        grinding: "Mletie",
        coffeebrewing: "Príprava kávy",
        milkfroth: "Napeňovanie mlieka",
        warmmilk: "Ohrev mlieka",
        hotwaterdispensing: "Výdaj horúcej vody",
        rinsephase: "Preplachovanie",
        cleanphase: "Čistenie",
        descalephase: "Odvápňovanie",
        cleaningmilksystem: "Čistenie mliečneho systému",
        beverageaborting: "Prerušenie",
      },
      care_steps: {
        empty_drip_tray: "Vyprázdnite odkvapkávaciu misku",
        empty_drip_tray_remove_container: "Vyprázdnite odkvapkávaciu misku a vyberte nádobu",
        insert_cleaning_tablet: "Vložte čistiacu tabletu",
        fill_descaler: "Nalejte odvápňovač do nádržky na vodu",
        empty_milk_container: "Vyprázdnite nádobu na mlieko",
        place_container: "Postavte nádobu pod výpust",
        clean_milk_container: "Vyčistite nádobu na mlieko",
        rinse_and_fill_water_tank: "Vypláchnite a naplňte nádržku na vodu",
      },
      alert: {
        beans: "Doplňte zásobník na zrnká",
        water_empty: "Naplňte nádržku na vodu",
        water_missing: "Vložte nádržku na vodu",
        tray_full: "Vyprázdnite odkvapkávaciu misku",
        tray_missing: "Vložte odkvapkávaciu misku",
        brewing_unit_missing: "Vložte spárovaciu jednotku",
        outlet_missing: "Vložte výpust kávy",
        descale_due: "Je čas na odvápnenie",
        descale_overdue: "Odvápnenie je po termíne",
        descale_blocked: "Odvápnite kávovar, aby ste mohli pokračovať",
        calc_n_clean: "Je čas na Calc'n'Clean",
        cleaning: "Je čas na čistenie",
        clean_brewing_unit: "Vyčistite spárovaciu jednotku",
        water_filter: "Vymeňte vodný filter",
      },
    },
    no_device: "Vyberte spotrebič v editore karty",
    device_missing: "Spotrebič sa nenašiel",
    editor: {
      device_id: "Spotrebič",
      name: "Názov",
      color: "Farba",
      hide_hero: "Kompaktné zobrazenie",
      hide_settings: "Skryť nastavenia spotrebiča",
      show_when_off: "Zobraziť ovládanie aj vo vypnutom stave",
      show_temperature: "Zobraziť teplotu prania",
      show_forecast: "Zobraziť prognózu energie a vody",
      show_today: "Zobraziť dnešný čas chodu",
      confirm_stop: "Pred zastavením sa spýtať",
      show_done_alert: "Zobraziť pripomienku po skončení",
    },
    card: {
      washer: "Práčka",
      dryer: "Sušička",
      dishwasher: "Umývačka riadu",
      oven: "Rúra",
      hob: "Indukčná varná doska",
      hood: "Digestor",
      coffee: "Kávovar",
      fridge: "Chladnička",
      description: "Stav a ovládanie spotrebiča Bosch Home Connect",
    },
  },
  nl: {
    op: {
      Inactive: "Inactief",
      Ready: "Klaar",
      DelayedStart: "Vertraagde start",
      Run: "In bedrijf",
      Pause: "Gepauzeerd",
      ActionRequired: "Actie vereist",
      Finished: "Voltooid",
      Error: "Fout",
      Aborting: "Wordt afgebroken",
    },
    off: "Uit",
    offline: "Niet verbonden",
    offline_hint: "Het apparaat kan niet in het netwerk worden gevonden",
    program: "Programma",
    choose_program: "Kies een programma",
    search: "Zoek programma's",
    no_results: "Geen programma's gevonden",
    start: "Start",
    start_delayed: "Start over {t}",
    pause: "Pauze",
    resume: "Hervatten",
    stop: "Stop",
    acknowledge: "Einde bevestigen",
    power_on: "Aanzetten",
    power: "Aan / uit",
    settings: "Apparaatinstellingen",
    estimated: "Verwachte duur",
    remaining: "Resterend",
    starts_in: "Start over",
    ends_at: "Eindigt om {t}",
    finished_at: "Beëindigd om {t}",
    elapsed: "Verstreken",
    end: "Eindigt",
    duration: "Duur",
    delay: "Vertraagde start",
    none: "Uit",
    temperature: "Temperatuur",
    current: "Huidig {v}",
    weight: "Gewicht",
    level: "Niveau",
    pyrolysis_level: "Pyrolyseniveau",
    probe: "Vlees",
    probe_target: "Kerntemperatuur",
    today: "Vandaag",
    stop_confirm: "Echt stoppen?",
    done_waiting: "Klaar om {t}: de deur is nog niet geopend",
    starts_one: "{n} start",
    starts_few: "{n} starts",
    starts_other: "{n} starts",
    preheating: "Voorverwarmen",
    last_cycle: "Laatste programma",
    usage: "Verbruik",
    energy: "Energie",
    water: "Water",
    this_month: "Deze maand",
    since: "Sinds {d}",
    last_months: "Laatste 6 maanden",
    this_year: "Dit jaar",
    per_cycle: "Gemiddelde per programma",
    total: "Totaal",
    usage_none: "Statistieken verschijnen zodra Home Assistant het eerste programma heeft geregistreerd",
    usage_error: "Kan de statistieken van Home Assistant niet lezen",
    forecast_energy: "Energie (relatief)",
    forecast_water: "Water (relatief)",
    salt: "Zout",
    rinse_aid: "Glansspoelmiddel",
    supply: { empty: "Leeg", nearly_empty: "Bijna leeg", full: "OK" },
    door: { open: "Deur open", closed: "Deur gesloten", locked: "Deur vergrendeld", ajar: "Deur op een kier" },
    spin: "Centrifugeren",
    spin_off: "Niet centrifugeren",
    cold: "Koud",
    rpm: "{n} omw/min",
    rinse_plus: "Spoelen plus",
    pretreatment: "Voorbehandeling",
    pretreatment_values: { prewash: "Voorwas", handsoak: "Inweken" },
    soak_temperature: "Inweektemperatuur",
    soak_duration: "Inweekduur",
    steam_intensity: "Stoomintensiteit",
    intensity: { middle: "Middel", high: "Hoog" },
    multiple_soak: "Meervoudig inweken",
    stains: "Vlekken",
    load_recommendation: "Aanbevolen belading",
    laundry_load: "Belading",
    drying_target: "Droogtegraad",
    drying_targets: {
      irondry: "Strijkdroog",
      gentledry: "Behoedzaam drogen",
      cupboarddry: "Kastdroog",
      cupboarddryplus: "Kastdroog plus",
      extradry: "Extra droog",
    },
    wrinkle_guard: "Kreukbescherming",
    wrinkle_duration: "Duur kreukbescherming",
    app_program: "Programma gekozen in de app",
    refresher: "Opfrissen",
    refresher_values: { shirt1: "1 overhemd", shirt5: "5 overhemden", business: "Zakelijk" },
    wash_spin: "Centrifugetoerental",
    alert: {
      foam: "Te veel schuim gedetecteerd",
      aborted: "Programma afgebroken",
      insert_food: "Plaats het gerecht in de oven",
      turn_food: "Draai het gerecht om",
      preheat_done: "Voorverwarmen voltooid",
      temp_high: "Oventemperatuur te hoog",
      confirm: "Bevestig de actie op het apparaat",
      open_door: "Open de deur",
      close_door: "Sluit de deur",
      power_outage: "Er was een stroomstoring: controleer het programma",
      warm_water: "Geen warm water",
      pump_blocked: "De circulatiepomp zit vast",
      hob_overheated: "De kookplaat is oververhit",
      hob_electronics_hot: "De elektronica van de kookplaat is te heet",
      hob_time_limit: "Een kookzone is uitgeschakeld na de maximale tijd",
      hob_voltage: "Probleem met de netspanning",
      finished: "Programma voltooid",
      timer_done: "Kookwekker afgelopen",
      salt: "Vul het zout bij",
      rinse_aid: "Vul het glansspoelmiddel bij",
      reload: "Je kunt wasgoed toevoegen: pauzeer het programma en open de deur",
      reload_now: "Je kunt de deur openen en wasgoed toevoegen",
      error: "Het apparaat rapporteert een fout",
      drying_done: "Drogen voltooid",
      condensate: "Leeg het condensreservoir",
      lint_filter: "Reinig het pluizenfilter",
      self_cleaning: "Reinig de zelfreinigende module",
      easyclean: "Reinig het EasyClean-filter",
      refresher: "Vul de opfrisser bij",
      care_cycle: "Een onderhoudsprogramma wordt aanbevolen",
      evaporator: "De verdamper is bevroren",
      aqua_stop: "AquaStop is geactiveerd: draai de kraan dicht en controleer op lekken",
      drain_blocked: "De afvoerpomp is geblokkeerd",
      draining: "Het water kan niet worden afgepompt",
      water_pressure: "De waterdruk is te laag",
      low_voltage: "De netspanning is te laag",
      calcified: "Het verwarmingselement is verkalkt",
      arm_blocked: "Een sproeiarm is geblokkeerd",
      arm_missing: "Een sproeiarm is niet gemonteerd",
      arm_error: "Probleem met de sproeiarm",
      care: "Machineverzorging aanbevolen",
      care_filter: "Machineverzorging en filterreiniging aanbevolen",
      smart_filter: "Reinig het filter",
      check_filter: "Controleer het filtersysteem",
      idos1_low: "Vul i-DOS 1 bij",
      idos2_low: "Vul i-DOS 2 bij",
      idos_defect: "De i-DOS-eenheid is defect",
      idos_tray: "Sluit de i-DOS-lade",
      drum_clean: "Trommelreiniging aanbevolen",
    },
    hint_remote_start: "Start op afstand is uitgeschakeld. Schakel dit in op het apparaat om het vanaf hier te starten",
    hint_close_door: "Sluit de deur om het programma te starten",
    hint_start_unavailable:
      "Het apparaat kan momenteel niet worden gestart. Controleer bijvoorbeeld of de deur gesloten is en start op afstand is ingeschakeld",
    hint_pick_starts: "Kies een programma om de oven te starten",
    hint_remote_off: "Bediening op afstand is niet actief",
    hint_local: "Wordt bediend via het apparaat",
    child_lock: "Kinderbeveiliging",
    zones: {
      FrontLeft: "Linksvoor",
      Left: "Flex links",
      RearLeft: "Linksachter",
      RearRight: "Rechtsachter",
      Right: "Flex rechts",
      FrontRight: "Rechtsvoor",
      Center: "Midden",
    },
    zone_mode: { off: "Uit", active: "Aan", residual: "Restwarmte", unselectable: "Niet selecteerbaar" },
    zones_all_off: "Alle kookzones zijn uit",
    power_level: "Vermogensstand",
    keep_warm: "Warmhouden",
    timer: "Timer",
    zone_start: "Kookzone inschakelen",
    zone_stop: "Kookzone uitschakelen",
    zone_note: "Werkt alleen als de kookplaat is ingeschakeld en bediening op afstand actief is",
    zone_unsupported: "Kookzones worden via de kookplaat ingeschakeld en ingesteld",
    groups: {
      favorite: "Favorieten",
      heatingmode: "Verwarmingsmethoden",
      microwave: "Magnetron",
      dish_automatic: "Automatische programma's",
      dish_recommendation: "Aanbevolen gerechten",
      cleaning: "Reiniging",
      subsequentmode: "Na het koken",
      other: "Programma's",
      beverage: "Klassiekers",
      coffeeworld: "Coffee World",
      cleaningmodes: "Onderhoud",
    },
    favorite: "Favoriet {n}",
    microwave_power: "Magnetron {w} W",
    microwave_max: "Magnetron max",
    kitchen_timer: "Kookwekker",
    kitchen_timer_start: "Kookwekker starten",
    kitchen_timer_cancel: "Kookwekker annuleren",
    phase: {
      None: "",
      PreRinse: "Voorspoelen",
      MainWash: "Hoofdwas",
      FinalRinse: "Naspoelen",
      Drying: "Drogen",
      // Dryer
      NoPhase: "",
      DetectingLoad: "Beladingsherkenning",
      Heating: "Verwarmen",
      CoolingDown: "Afkoelen",
      AdditionalCoolingDown: "Extra afkoelen",
      GuardingWrinkle: "Kreukbescherming",
      IronDryReached: "Strijkdroog",
      GentlyDryReached: "Behoedzaam drogen",
      CupboardDryReached: "Kastdroog",
      CupboardDryPlusReached: "Kastdroog plus",
      ExtraDryReached: "Extra droog",
      SlightlyDampReached: "Licht vochtig",
      CleaningHeatExchanger: "Warmtewisselaar reinigen",
      LaundryRefreshing: "Opfrissen",
    },
    fridge: {
      fridge: "Koelgedeelte",
      freezer: "Vriesgedeelte",
      chiller: "Versvak",
      chiller_left: "Versvak links",
      chiller_right: "Versvak rechts",
      mode: "Modus",
      humidity: "Vochtigheid",
      dispenser: "Dispenser",
      door_alarm: "{zone}: de deur staat te lang open",
      temp_alarm: "{zone}: de temperatuur is te hoog",
      filter_full: "Vervang het waterfilter",
      filter_soon: "Het waterfilter is bijna vol",
      water_expired: "Het water in de dispenser is oud: tap wat af",
      ice_expired: "Het ijs is oud: leeg het bakje",
      ice_empty: "Het ijsbakje is leeg",
      water_filter: "Waterfilter",
      defrost: "Ontdooien",
      sabbath: "Sabbatmodus",
    },
    hood: {
      speed: "Stand {n}",
      speeds: "Ventilatorstand",
      light_on: "Licht aan",
      grease_filter: "Vetfilter",
      carbon_filter: "Koolstoffilter",
      clean_grease_filter: "Reinig het vetfilter",
      change_carbon_filter: "Vervang het koolstoffilter",
      interval_times: "{on} aan, {off} uit",
      stops_at: "Schakelt uit om {t}",
      light_off: "Uit",
    },
    coffee: {
      strength: "Sterkte",
      quantity: "Hoeveelheid",
      milk_ratio: "Melkaandeel",
      beverage: "Drank",
      aroma: "Aroma",
      size: "Grootte",
      water_temperature: "Temperatuur",
      water: "Water",
      tray: "Lekbak",
      bean_amount_values: {
        mild: "Mild",
        normal: "Normaal",
        strong: "Sterk",
        verystrong: "Extra sterk",
      },
      aroma_values: {
        fine: "Fijn",
        balanced: "Gebalanceerd",
        distinctive: "Uitgesproken",
      },
      water_values: {
        full: "OK",
        nearly_empty: "Bijna leeg",
        empty: "Leeg",
        not_inserted: "Niet geplaatst",
      },
      tray_values: {
        ok: "OK",
        full: "Vol",
        not_inserted: "Niet geplaatst",
      },
      phases: {
        startphase: "Starten",
        preliminary: "Voorbereiden",
        brewingunitmovesup: "Voorbereiden",
        brewingunitmovesdown: "Voorbereiden",
        grinding: "Malen",
        coffeebrewing: "Koffie zetten",
        milkfroth: "Melk opschuimen",
        warmmilk: "Melk verwarmen",
        hotwaterdispensing: "Heet water",
        rinsephase: "Spoelen",
        cleanphase: "Reinigen",
        descalephase: "Ontkalken",
        cleaningmilksystem: "Melksysteem reinigen",
        beverageaborting: "Stoppen",
      },
      care_steps: {
        empty_drip_tray: "Leeg de lekbak",
        empty_drip_tray_remove_container: "Leeg de lekbak en verwijder de opvangbak",
        insert_cleaning_tablet: "Plaats het reinigingstablet",
        fill_descaler: "Giet de ontkalker in het waterreservoir",
        empty_milk_container: "Leeg het melkreservoir",
        place_container: "Zet een opvangbak onder de uitloop",
        clean_milk_container: "Reinig het melkreservoir",
        rinse_and_fill_water_tank: "Spoel het waterreservoir om en vul het",
      },
      alert: {
        beans: "Vul het bonenreservoir bij",
        water_empty: "Vul het waterreservoir",
        water_missing: "Plaats het waterreservoir",
        tray_full: "Leeg de lekbak",
        tray_missing: "Plaats de lekbak",
        brewing_unit_missing: "Plaats de zetgroep",
        outlet_missing: "Plaats de koffie-uitloop",
        descale_due: "Tijd om te ontkalken",
        descale_overdue: "Ontkalken is te laat",
        descale_blocked: "Ontkalk de machine om verder te gaan",
        calc_n_clean: "Tijd voor Calc'n'Clean",
        cleaning: "Tijd om te reinigen",
        clean_brewing_unit: "Reinig de zetgroep",
        water_filter: "Vervang het waterfilter",
      },
    },
    no_device: "Kies een apparaat in de kaarteditor",
    device_missing: "Apparaat niet gevonden",
    editor: {
      device_id: "Apparaat",
      name: "Naam",
      color: "Kleur",
      hide_hero: "Compacte weergave",
      hide_settings: "Apparaatinstellingen verbergen",
      show_when_off: "Bediening ook tonen als het apparaat uit is",
      show_temperature: "Wastemperatuur tonen",
      show_forecast: "Energie- en waterprognose tonen",
      show_today: "Looptijd van vandaag tonen",
      confirm_stop: "Bevestiging vragen voor het stoppen",
      show_done_alert: "Melding ‘klaar’ tonen",
    },
    card: {
      washer: "Wasmachine",
      dryer: "Wasdroger",
      dishwasher: "Vaatwasser",
      oven: "Oven",
      hob: "Inductiekookplaat",
      hood: "Afzuigkap",
      coffee: "Koffiemachine",
      fridge: "Koelkast",
      description: "Status en bediening van een Bosch Home Connect apparaat",
    },
  },
  fr: {
    op: {
      Inactive: "Inactif",
      Ready: "Prêt",
      DelayedStart: "Départ différé",
      Run: "En cours",
      Pause: "En pause",
      ActionRequired: "Action requise",
      Finished: "Terminé",
      Error: "Erreur",
      Aborting: "Arrêt en cours",
    },
    off: "Éteint",
    offline: "Déconnecté",
    offline_hint: "L'appareil est inaccessible sur le réseau",
    program: "Programme",
    choose_program: "Choisir un programme",
    search: "Rechercher des programmes",
    no_results: "Aucun programme trouvé",
    start: "Démarrer",
    start_delayed: "Démarrage dans {t}",
    pause: "Pause",
    resume: "Reprendre",
    stop: "Arrêter",
    acknowledge: "Confirmer la fin",
    power_on: "Allumer",
    power: "Alimentation",
    settings: "Paramètres de l'appareil",
    estimated: "Durée estimée",
    remaining: "Temps restant",
    starts_in: "Démarre dans",
    ends_at: "Fin à {t}",
    finished_at: "Terminé à {t}",
    elapsed: "Écoulé",
    end: "Fin",
    duration: "Durée",
    delay: "Départ différé",
    none: "Désactivé",
    temperature: "Température",
    current: "Actuellement {v}",
    weight: "Poids",
    level: "Niveau",
    pyrolysis_level: "Niveau de pyrolyse",
    probe: "Sonde",
    probe_target: "Température à cœur",
    today: "Aujourd'hui",
    stop_confirm: "Vraiment arrêter ?",
    done_waiting: "Terminé à {t} : la porte n'a pas encore été ouverte",
    starts_one: "{n} démarrage",
    starts_few: "{n} démarrages",
    starts_other: "{n} démarrages",
    preheating: "Préchauffage",
    last_cycle: "Dernier cycle",
    usage: "Consommation",
    energy: "Énergie",
    water: "Eau",
    this_month: "Ce mois-ci",
    since: "Depuis le {d}",
    last_months: "6 derniers mois",
    this_year: "Cette année",
    per_cycle: "Moyenne par cycle",
    total: "Total",
    usage_none: "Les statistiques s'affichent après le premier cycle enregistré par Home Assistant",
    usage_error: "Impossible de lire les statistiques Home Assistant",
    forecast_energy: "Énergie (relative)",
    forecast_water: "Eau (relative)",
    salt: "Sel régénérant",
    rinse_aid: "Liquide de rinçage",
    supply: { empty: "Vide", nearly_empty: "Faible", full: "OK" },
    door: { open: "Porte ouverte", closed: "Porte fermée", locked: "Porte verrouillée", ajar: "Porte entrouverte" },
    spin: "Essorage",
    spin_off: "Sans essorage",
    cold: "Froid",
    rpm: "{n} tr/min",
    rinse_plus: "Rinçage plus",
    pretreatment: "Prétraitement",
    pretreatment_values: { prewash: "Prélavage", handsoak: "Trempage" },
    soak_temperature: "Température de trempage",
    soak_duration: "Durée de trempage",
    steam_intensity: "Intensité vapeur",
    intensity: { middle: "Moyenne", high: "Élevée" },
    multiple_soak: "Trempage multiple",
    stains: "Anti-taches",
    load_recommendation: "Charge recommandée",
    laundry_load: "Charge",
    drying_target: "Degré de séchage",
    drying_targets: {
      irondry: "Prêt à repasser",
      gentledry: "Séchage délicat",
      cupboarddry: "Prêt à ranger",
      cupboarddryplus: "Prêt à ranger plus",
      extradry: "Très sec",
    },
    wrinkle_guard: "Antifroissage",
    wrinkle_duration: "Durée antifroissage",
    app_program: "Programme choisi dans l'application",
    refresher: "Rafraîchissement",
    refresher_values: { shirt1: "1 chemise", shirt5: "5 chemises", business: "Costume / Tailleur" },
    wash_spin: "Vitesse d'essorage",
    alert: {
      foam: "Excès de mousse détecté",
      aborted: "Programme interrompu",
      insert_food: "Enfournez le plat",
      turn_food: "Il est temps de retourner le plat",
      preheat_done: "Préchauffage terminé",
      temp_high: "Température du four trop élevée",
      confirm: "Confirmez l'action sur l'appareil",
      open_door: "Ouvrez la porte",
      close_door: "Fermez la porte",
      power_outage: "Coupure de courant détectée : vérifiez le programme",
      warm_water: "Pas d'arrivée d'eau chaude",
      pump_blocked: "La pompe de vidange est bloquée",
      hob_overheated: "La table de cuisson a surchauffé",
      hob_electronics_hot: "L'électronique de la table de cuisson est trop chaude",
      hob_time_limit: "Une zone s'est éteinte après sa durée maximale",
      hob_voltage: "Problème de tension d'alimentation",
      finished: "Programme terminé",
      timer_done: "Minuterie terminée",
      salt: "Ajoutez du sel régénérant",
      rinse_aid: "Ajoutez du liquide de rinçage",
      reload: "Ajout de linge possible : mettez en pause et ouvrez la porte",
      reload_now: "Vous pouvez ouvrir la porte et ajouter du linge",
      error: "L'appareil signale une erreur",
      drying_done: "Séchage terminé",
      condensate: "Videz le bac de récupération d'eau",
      lint_filter: "Nettoyez le filtre à peluches",
      self_cleaning: "Nettoyez le module autonettoyant",
      easyclean: "Nettoyez le filtre EasyClean",
      refresher: "Remplissez le réservoir de rafraîchissement",
      care_cycle: "Un cycle d'entretien est recommandé",
      evaporator: "L'évaporateur est givré",
      aqua_stop: "AquaStop déclenché : fermez le robinet et recherchez les fuites",
      drain_blocked: "La pompe de vidange est bloquée",
      draining: "Impossible de vidanger l'eau",
      water_pressure: "La pression de l'eau est trop faible",
      low_voltage: "La tension d'alimentation est trop basse",
      calcified: "Le chauffe-eau est entartré",
      arm_blocked: "Un bras de lavage est bloqué",
      arm_missing: "Un bras de lavage n'est pas monté",
      arm_error: "Problème avec le bras de lavage",
      care: "Un entretien de la machine est recommandé",
      care_filter: "Un entretien de la machine et un nettoyage des filtres sont recommandés",
      smart_filter: "Nettoyez le filtre",
      check_filter: "Vérifiez le système de filtres",
      idos1_low: "Remplissez i-DOS 1",
      idos2_low: "Remplissez i-DOS 2",
      idos_defect: "Le système i-DOS est défectueux",
      idos_tray: "Fermez le tiroir i-DOS",
      drum_clean: "Un nettoyage du tambour est recommandé",
    },
    hint_remote_start: "Le démarrage à distance est désactivé : activez-le sur l'appareil pour démarrer d'ici",
    hint_close_door: "Fermez la porte pour démarrer le programme",
    hint_start_unavailable:
      "L'appareil n'accepte pas de démarrage pour le moment. Vérifiez par exemple que la porte est fermée et que le démarrage à distance est activé",
    hint_pick_starts: "Choisissez un programme pour démarrer le four",
    hint_remote_off: "Le contrôle à distance n'est pas actif",
    hint_local: "En cours d'utilisation depuis les commandes de l'appareil",
    child_lock: "Sécurité enfants",
    zones: {
      FrontLeft: "Avant gauche",
      Left: "Zone modulable gauche",
      RearLeft: "Arrière gauche",
      RearRight: "Arrière droit",
      Right: "Zone modulable droite",
      FrontRight: "Avant droit",
      Center: "Centre",
    },
    zone_mode: { off: "Éteint", active: "Allumé", residual: "Chaleur résiduelle", unselectable: "Non sélectionnable" },
    zones_all_off: "Toutes les zones sont éteintes",
    power_level: "Niveau de puissance",
    keep_warm: "Maintien au chaud",
    timer: "Minuterie",
    zone_start: "Allumer la zone",
    zone_stop: "Éteindre la zone",
    zone_note: "Fonctionne uniquement avec la table allumée et le contrôle à distance actif",
    zone_unsupported: "Les zones s'allument et se règlent sur la table de cuisson",
    groups: {
      favorite: "Favoris",
      heatingmode: "Modes de cuisson",
      microwave: "Micro-ondes",
      dish_automatic: "Programmes automatiques",
      dish_recommendation: "Plats recommandés",
      cleaning: "Nettoyage",
      subsequentmode: "Après la cuisson",
      other: "Programmes",
      beverage: "Classiques",
      coffeeworld: "Coffee World",
      cleaningmodes: "Entretien",
    },
    favorite: "Favori {n}",
    microwave_power: "Micro-ondes {w} W",
    microwave_max: "Micro-ondes max",
    kitchen_timer: "Minuterie",
    kitchen_timer_start: "Démarrer la minuterie",
    kitchen_timer_cancel: "Annuler la minuterie",
    phase: {
      None: "",
      PreRinse: "Prélavage",
      MainWash: "Lavage",
      FinalRinse: "Rinçage final",
      Drying: "Séchage",
      // Dryer
      NoPhase: "",
      DetectingLoad: "Détection de la charge",
      Heating: "Chauffe",
      CoolingDown: "Refroidissement",
      AdditionalCoolingDown: "Refroidissement supplémentaire",
      GuardingWrinkle: "Antifroissage",
      IronDryReached: "Prêt à repasser",
      GentlyDryReached: "Séchage délicat",
      CupboardDryReached: "Prêt à ranger",
      CupboardDryPlusReached: "Prêt à ranger plus",
      ExtraDryReached: "Très sec",
      SlightlyDampReached: "Légèrement humide",
      CleaningHeatExchanger: "Nettoyage de l'échangeur thermique",
      LaundryRefreshing: "Rafraîchissement",
    },
    fridge: {
      fridge: "Réfrigérateur",
      freezer: "Congélateur",
      chiller: "Compartiment fraîcheur",
      chiller_left: "Compartiment fraîcheur gauche",
      chiller_right: "Compartiment fraîcheur droit",
      mode: "Mode",
      humidity: "Humidité",
      dispenser: "Distributeur",
      door_alarm: "{zone} : la porte est ouverte depuis trop longtemps",
      temp_alarm: "{zone} : la température est trop élevée",
      filter_full: "Remplacez le filtre à eau",
      filter_soon: "Le filtre à eau est bientôt à remplacer",
      water_expired: "L'eau du distributeur est ancienne : faites-en couler",
      ice_expired: "La glace est ancienne : videz le bac",
      ice_empty: "Le bac à glaçons est vide",
      water_filter: "Filtre à eau",
      defrost: "Dégivrage",
      sabbath: "Mode sabbat",
    },
    hood: {
      speed: "Vitesse {n}",
      speeds: "Vitesse",
      light_on: "Éclairage allumé",
      grease_filter: "Filtre à graisse",
      carbon_filter: "Filtre à charbon",
      clean_grease_filter: "Nettoyez le filtre à graisse",
      change_carbon_filter: "Remplacez le filtre à charbon",
      interval_times: "{on} actif, {off} arrêt",
      stops_at: "Arrêt à {t}",
      light_off: "Éteint",
    },
    coffee: {
      strength: "Intensité",
      quantity: "Quantité",
      milk_ratio: "Lait",
      beverage: "Boisson",
      aroma: "Arôme",
      size: "Taille",
      water_temperature: "Température",
      water: "Eau",
      tray: "Bac récolte-gouttes",
      bean_amount_values: {
        mild: "Doux",
        normal: "Normal",
        strong: "Fort",
        verystrong: "Très fort",
      },
      aroma_values: {
        fine: "Fin",
        balanced: "Équilibré",
        distinctive: "Corsé",
      },
      water_values: {
        full: "OK",
        nearly_empty: "Faible",
        empty: "Vide",
        not_inserted: "Non inséré",
      },
      tray_values: {
        ok: "OK",
        full: "Plein",
        not_inserted: "Non inséré",
      },
      phases: {
        startphase: "Démarrage",
        preliminary: "Préparation",
        brewingunitmovesup: "Préparation",
        brewingunitmovesdown: "Préparation",
        grinding: "Mouture",
        coffeebrewing: "Préparation du café",
        milkfroth: "Mousse de lait",
        warmmilk: "Chauffage du lait",
        hotwaterdispensing: "Distribution d'eau chaude",
        rinsephase: "Rinçage",
        cleanphase: "Nettoyage",
        descalephase: "Détartrage",
        cleaningmilksystem: "Nettoyage du système à lait",
        beverageaborting: "Arrêt en cours",
      },
      care_steps: {
        empty_drip_tray: "Videz le bac récolte-gouttes",
        empty_drip_tray_remove_container: "Videz le bac récolte-gouttes et retirez le récipient",
        insert_cleaning_tablet: "Insérez la pastille de nettoyage",
        fill_descaler: "Versez le détartrant dans le réservoir d'eau",
        empty_milk_container: "Videz le réservoir à lait",
        place_container: "Placez un récipient sous la buse",
        clean_milk_container: "Nettoyez le réservoir à lait",
        rinse_and_fill_water_tank: "Rincez et remplissez le réservoir d'eau",
      },
      alert: {
        beans: "Remplissez le bac à grains",
        water_empty: "Remplissez le réservoir d'eau",
        water_missing: "Insérez le réservoir d'eau",
        tray_full: "Videz le bac récolte-gouttes",
        tray_missing: "Insérez le bac récolte-gouttes",
        brewing_unit_missing: "Insérez l'unité de percolation",
        outlet_missing: "Insérez la buse à café",
        descale_due: "Détartrage nécessaire",
        descale_overdue: "Détartrage en retard",
        descale_blocked: "Détartrez la machine pour continuer",
        calc_n_clean: "Cycle Calc'n'Clean nécessaire",
        cleaning: "Nettoyage de la machine nécessaire",
        clean_brewing_unit: "Nettoyez l'unité de percolation",
        water_filter: "Remplacez le filtre à eau",
      },
    },
    no_device: "Choisissez un appareil dans l'éditeur de la carte",
    device_missing: "Appareil introuvable",
    editor: {
      device_id: "Appareil",
      name: "Nom",
      color: "Couleur",
      hide_hero: "Vue compacte",
      hide_settings: "Masquer les paramètres de l'appareil",
      show_when_off: "Afficher les commandes même à l'arrêt",
      show_temperature: "Afficher la température de lavage",
      show_forecast: "Afficher les prévisions d'énergie et d'eau",
      show_today: "Afficher la durée d'aujourd'hui",
      confirm_stop: "Demander confirmation avant d'arrêter",
      show_done_alert: "Afficher le rappel de fin",
    },
    card: {
      washer: "Lave-linge",
      dryer: "Sèche-linge",
      dishwasher: "Lave-vaisselle",
      oven: "Four",
      hob: "Table à induction",
      hood: "Hotte",
      coffee: "Machine à café",
      fridge: "Réfrigérateur",
      description: "État et commandes pour un appareil Bosch Home Connect",
    },
  },
  cs: {
    op: {
      Inactive: "Neaktivní",
      Ready: "Připraveno",
      DelayedStart: "Odložený start",
      Run: "Probíhá program",
      Pause: "Pozastaveno",
      ActionRequired: "Vyžaduje zásah",
      Finished: "Dokončeno",
      Error: "Chyba",
      Aborting: "Ukončování",
    },
    off: "Vypnuto",
    offline: "Odpojeno",
    offline_hint: "Spotřebič není dostupný v síti",
    program: "Program",
    choose_program: "Vybrat program",
    search: "Hledat programy",
    no_results: "Nebyly nalezeny žádné programy",
    start: "Spustit",
    start_delayed: "Spustit za {t}",
    pause: "Pozastavit",
    resume: "Pokračovat",
    stop: "Zastavit",
    acknowledge: "Potvrdit konec",
    power_on: "Zapnout",
    power: "Napájení",
    settings: "Nastavení spotřebiče",
    estimated: "Odhadovaná doba",
    remaining: "Zbývá",
    starts_in: "Spustí se za",
    ends_at: "Skončí v {t}",
    finished_at: "Dokončeno v {t}",
    elapsed: "Uplynulo",
    end: "Konec",
    duration: "Doba trvání",
    delay: "Odložený start",
    none: "Vypnuto",
    temperature: "Teplota",
    current: "Aktuálně {v}",
    weight: "Hmotnost",
    level: "Úroveň",
    pyrolysis_level: "Stupeň pyrolýzy",
    probe: "Sonda",
    probe_target: "Teplota jádra",
    today: "Dnes",
    stop_confirm: "Opravdu zastavit?",
    done_waiting: "Hotovo v {t}: dvířka ještě nebyla otevřena",
    starts_one: "{n} spuštění",
    starts_few: "{n} spuštění",
    starts_other: "{n} spuštění",
    preheating: "Předehřívání",
    last_cycle: "Poslední cyklus",
    usage: "Spotřeba",
    energy: "Energie",
    water: "Voda",
    this_month: "Tento měsíc",
    since: "Od {d}",
    last_months: "Posledních 6 měsíců",
    this_year: "Tento rok",
    per_cycle: "Průměr na cyklus",
    total: "Celkem",
    usage_none: "Statistiky se zobrazí po prvním cyklu zaznamenaném v Home Assistantu",
    usage_error: "Nepodařilo se načíst statistiky Home Assistantu",
    forecast_energy: "Energie (relativně)",
    forecast_water: "Voda (relativně)",
    salt: "Sůl",
    rinse_aid: "Leštidlo",
    supply: { empty: "Prázdné", nearly_empty: "Dochází", full: "V pořádku" },
    door: { open: "Dvířka otevřená", closed: "Dvířka zavřená", locked: "Dvířka zamčená", ajar: "Dvířka pootevřená" },
    spin: "Odstřeďování",
    spin_off: "Bez odstřeďování",
    cold: "Studená",
    rpm: "{n} ot./min",
    rinse_plus: "Extra máchání",
    pretreatment: "Předběžné ošetření",
    pretreatment_values: { prewash: "Předpírka", handsoak: "Namáčení" },
    soak_temperature: "Teplota namáčení",
    soak_duration: "Doba namáčení",
    steam_intensity: "Intenzita páry",
    intensity: { middle: "Střední", high: "Vysoká" },
    multiple_soak: "Vícenásobné namáčení",
    stains: "Skvrny",
    load_recommendation: "Doporučená náplň",
    laundry_load: "Náplň",
    drying_target: "Stupeň sušení",
    drying_targets: {
      irondry: "K žehlení",
      gentledry: "Šetrné sušení",
      cupboarddry: "Do skříně",
      cupboarddryplus: "Do skříně plus",
      extradry: "Extra suché",
    },
    wrinkle_guard: "Ochrana proti pomačkání",
    wrinkle_duration: "Doba ochrany proti pomačkání",
    app_program: "Program vybraný v aplikaci",
    refresher: "Osvěžení",
    refresher_values: { shirt1: "1 košile", shirt5: "5 košil", business: "Business" },
    wash_spin: "Otáčky odstřeďování",
    alert: {
      foam: "Zjištěno nadměrné pěnění",
      aborted: "Program byl přerušen",
      insert_food: "Vložte jídlo do trouby",
      turn_food: "Je čas jídlo obrátit",
      preheat_done: "Předehřívání dokončeno",
      temp_high: "Teplota trouby je příliš vysoká",
      confirm: "Potvrďte akci na spotřebiči",
      open_door: "Otevřete dvířka",
      close_door: "Zavřete dvířka",
      power_outage: "Došlo k výpadku proudu: zkontrolujte program",
      warm_water: "Chybí přívod teplé vody",
      pump_blocked: "Oběhové čerpadlo je zablokované",
      hob_overheated: "Varná deska se přehřála",
      hob_electronics_hot: "Elektronika varné desky je příliš horká",
      hob_time_limit: "Varná zóna se po uplynutí maximální doby vypnula",
      hob_voltage: "Problém s napájecím napětím",
      finished: "Program dokončen",
      timer_done: "Minutka doběhla",
      salt: "Doplňte sůl",
      rinse_aid: "Doplňte leštidlo",
      reload: "Můžete přidat prádlo: pozastavte program a otevřete dvířka",
      reload_now: "Můžete otevřít dvířka a přidat prádlo",
      error: "Spotřebič hlásí chybu",
      drying_done: "Sušení dokončeno",
      condensate: "Vyprázdněte nádobu na kondenzát",
      lint_filter: "Vyčistěte filtr na vlákna",
      self_cleaning: "Vyčistěte samočisticí jednotku",
      easyclean: "Vyčistěte filtr EasyClean",
      refresher: "Doplňte osvěžovací prostředek",
      care_cycle: "Doporučuje se spustit program údržby",
      evaporator: "Výparník je zamrzlý",
      aqua_stop: "Zasáhl AquaStop: zavřete kohoutek a zkontrolujte úniky",
      drain_blocked: "Vypouštěcí čerpadlo je zablokované",
      draining: "Vodu nelze vypustit",
      water_pressure: "Tlak vody je příliš nízký",
      low_voltage: "Napájecí napětí je příliš nízké",
      calcified: "Ohřívač vody je zanesený vodním kamenem",
      arm_blocked: "Ostřikovací rameno je zablokované",
      arm_missing: "Ostřikovací rameno není namontované",
      arm_error: "Problém s ostřikovacím ramenem",
      care: "Doporučuje se údržba myčky",
      care_filter: "Doporučuje se údržba myčky a čištění filtrů",
      smart_filter: "Vyčistěte filtr",
      check_filter: "Zkontrolujte filtrační systém",
      idos1_low: "Doplňte i-DOS 1",
      idos2_low: "Doplňte i-DOS 2",
      idos_defect: "Jednotka i-DOS je vadná",
      idos_tray: "Zavřete zásuvku i-DOS",
      drum_clean: "Doporučuje se čištění bubnu",
    },
    hint_remote_start: "Vzdálený start je vypnutý. Chcete-li program spustit odtud, povolte ho na spotřebiči",
    hint_close_door: "Před spuštěním programu zavřete dvířka",
    hint_start_unavailable:
      "Spotřebič teď nelze spustit. Zkontrolujte například, zda jsou zavřená dvířka a povolený vzdálený start",
    hint_pick_starts: "Vyberte program a trouba se spustí",
    hint_remote_off: "Vzdálené ovládání není aktivní",
    hint_local: "Spotřebič se právě ovládá přímo na místě",
    child_lock: "Dětská pojistka",
    zones: {
      FrontLeft: "Vpředu vlevo",
      Left: "Levá flexibilní zóna",
      RearLeft: "Vzadu vlevo",
      RearRight: "Vzadu vpravo",
      Right: "Pravá flexibilní zóna",
      FrontRight: "Vpředu vpravo",
      Center: "Uprostřed",
    },
    zone_mode: { off: "Vypnuto", active: "Zapnuto", residual: "Zbytkové teplo", unselectable: "Nelze vybrat" },
    zones_all_off: "Všechny zóny jsou vypnuté",
    power_level: "Stupeň výkonu",
    keep_warm: "Udržování teploty",
    timer: "Časovač",
    zone_start: "Zapnout zónu",
    zone_stop: "Vypnout zónu",
    zone_note: "Funguje jen při zapnuté varné desce a aktivním vzdáleném ovládání",
    zone_unsupported: "Varné zóny se zapínají a nastavují přímo na varné desce",
    groups: {
      favorite: "Oblíbené",
      heatingmode: "Druhy ohřevu",
      microwave: "Mikrovlny",
      dish_automatic: "Automatické programy",
      dish_recommendation: "Doporučené pokrmy",
      cleaning: "Čištění",
      subsequentmode: "Po vaření",
      other: "Programy",
      beverage: "Klasika",
      coffeeworld: "Coffee World",
      cleaningmodes: "Údržba",
    },
    favorite: "Oblíbené {n}",
    microwave_power: "Mikrovlny {w} W",
    microwave_max: "Mikrovlny max",
    kitchen_timer: "Minutka",
    kitchen_timer_start: "Spustit minutku",
    kitchen_timer_cancel: "Zrušit minutku",
    phase: {
      None: "",
      PreRinse: "Předmytí",
      MainWash: "Hlavní mytí",
      FinalRinse: "Závěrečný oplach",
      Drying: "Sušení",
      // Dryer
      NoPhase: "",
      DetectingLoad: "Rozpoznávání náplně",
      Heating: "Ohřev",
      CoolingDown: "Chlazení",
      AdditionalCoolingDown: "Dodatečné chlazení",
      GuardingWrinkle: "Ochrana proti pomačkání",
      IronDryReached: "Dosažen stupeň k žehlení",
      GentlyDryReached: "Dosažen stupeň šetrného sušení",
      CupboardDryReached: "Dosažen stupeň do skříně",
      CupboardDryPlusReached: "Dosažen stupeň do skříně plus",
      ExtraDryReached: "Dosažen stupeň extra suché",
      SlightlyDampReached: "Mírně vlhké prádlo",
      CleaningHeatExchanger: "Čištění výměníku tepla",
      LaundryRefreshing: "Osvěžování prádla",
    },
    fridge: {
      fridge: "Chladnička",
      freezer: "Mraznička",
      chiller: "Zóna čerstvosti",
      chiller_left: "Levá zóna čerstvosti",
      chiller_right: "Pravá zóna čerstvosti",
      mode: "Režim",
      humidity: "Vlhkost",
      dispenser: "Dávkovač",
      door_alarm: "{zone}: dvířka jsou otevřená příliš dlouho",
      temp_alarm: "{zone}: teplota je příliš vysoká",
      filter_full: "Vyměňte vodní filtr",
      filter_soon: "Vodní filtr je téměř vyčerpaný",
      water_expired: "Voda v dávkovači je stará: část odpusťte",
      ice_expired: "Led je starý: vyprázdněte nádobu",
      ice_empty: "Nádoba na led je prázdná",
      water_filter: "Vodní filtr",
      defrost: "Odmrazování",
      sabbath: "Sabatový režim",
    },
    hood: {
      speed: "Rychlost {n}",
      speeds: "Rychlost",
      light_on: "Světlo zapnuto",
      grease_filter: "Tukový filtr",
      carbon_filter: "Uhlíkový filtr",
      clean_grease_filter: "Vyčistěte tukový filtr",
      change_carbon_filter: "Vyměňte uhlíkový filtr",
      interval_times: "{on} zapnuto, {off} vypnuto",
      stops_at: "Vypne se v {t}",
      light_off: "Vypnuto",
    },
    coffee: {
      strength: "Síla kávy",
      quantity: "Množství",
      milk_ratio: "Podíl mléka",
      beverage: "Nápoj",
      aroma: "Aroma",
      size: "Velikost",
      water_temperature: "Teplota",
      water: "Voda",
      tray: "Odkapávací miska",
      bean_amount_values: {
        mild: "Jemná",
        normal: "Normální",
        strong: "Silná",
        verystrong: "Velmi silná",
      },
      aroma_values: {
        fine: "Jemné",
        balanced: "Vyvážené",
        distinctive: "Výrazné",
      },
      water_values: {
        full: "OK",
        nearly_empty: "Dochází",
        empty: "Prázdná nádržka",
        not_inserted: "Nádržka není vložená",
      },
      tray_values: {
        ok: "OK",
        full: "Plná",
        not_inserted: "Není vložená",
      },
      phases: {
        startphase: "Spouštění",
        preliminary: "Příprava",
        brewingunitmovesup: "Příprava",
        brewingunitmovesdown: "Příprava",
        grinding: "Mletí",
        coffeebrewing: "Příprava kávy",
        milkfroth: "Napěňování mléka",
        warmmilk: "Ohřívání mléka",
        hotwaterdispensing: "Výdej horké vody",
        rinsephase: "Proplachování",
        cleanphase: "Čištění",
        descalephase: "Odvápňování",
        cleaningmilksystem: "Čištění mléčného systému",
        beverageaborting: "Ukončování",
      },
      care_steps: {
        empty_drip_tray: "Vyprázdněte odkapávací misku",
        empty_drip_tray_remove_container: "Vyprázdněte odkapávací misku a vyjměte nádobu",
        insert_cleaning_tablet: "Vložte čisticí tabletu",
        fill_descaler: "Nalijte odvápňovač do nádržky na vodu",
        empty_milk_container: "Vyprázdněte nádobu na mléko",
        place_container: "Postavte nádobu pod výpusť",
        clean_milk_container: "Vyčistěte nádobu na mléko",
        rinse_and_fill_water_tank: "Vypláchněte a naplňte nádržku na vodu",
      },
      alert: {
        beans: "Doplňte zásobník na kávová zrna",
        water_empty: "Naplňte nádržku na vodu",
        water_missing: "Vložte nádržku na vodu",
        tray_full: "Vyprázdněte odkapávací misku",
        tray_missing: "Vložte odkapávací misku",
        brewing_unit_missing: "Vložte spařovací jednotku",
        outlet_missing: "Nasaďte výpusť kávy",
        descale_due: "Je čas na odvápnění",
        descale_overdue: "Odvápnění je po termínu",
        descale_blocked: "Chcete-li pokračovat, odvápněte kávovar",
        calc_n_clean: "Je čas na Calc'n'Clean",
        cleaning: "Je čas vyčistit kávovar",
        clean_brewing_unit: "Vyčistěte spařovací jednotku",
        water_filter: "Vyměňte vodní filtr",
      },
    },
    no_device: "Vyberte spotřebič v editoru karty",
    device_missing: "Spotřebič nebyl nalezen",
    editor: {
      device_id: "Spotřebič",
      name: "Název",
      color: "Barva",
      hide_hero: "Kompaktní zobrazení",
      hide_settings: "Skrýt nastavení spotřebiče",
      show_when_off: "Zobrazit ovládání i ve vypnutém stavu",
      show_temperature: "Zobrazit teplotu praní",
      show_forecast: "Zobrazit prognózu energie a vody",
      show_today: "Zobrazit dnešní dobu chodu",
      confirm_stop: "Před zastavením se zeptat",
      show_done_alert: "Zobrazit připomínku po dokončení",
    },
    card: {
      washer: "Pračka",
      dryer: "Sušička",
      dishwasher: "Myčka nádobí",
      oven: "Trouba",
      hob: "Indukční varná deska",
      hood: "Digestoř",
      coffee: "Kávovar",
      fridge: "Chladnička",
      description: "Stav a ovládání spotřebiče Bosch Home Connect",
    },
  },
  sr: {
    op: {
      Inactive: "Неактивно",
      Ready: "Спремно",
      DelayedStart: "Одложени старт",
      Run: "У току",
      Pause: "Паузирано",
      ActionRequired: "Потребна радња",
      Finished: "Завршено",
      Error: "Грешка",
      Aborting: "Прекидање",
    },
    off: "Искључено",
    offline: "Није повезано",
    offline_hint: "Апарат није доступан на мрежи",
    program: "Програм",
    choose_program: "Изаберите програм",
    search: "Претражите програме",
    no_results: "Ниједан програм није пронађен",
    start: "Покрени",
    start_delayed: "Покрени за {t}",
    pause: "Паузирај",
    resume: "Настави",
    stop: "Заустави",
    acknowledge: "Потврди завршетак",
    power_on: "Укључи",
    power: "Напајање",
    settings: "Подешавања апарата",
    estimated: "Процењено трајање",
    remaining: "Преостало",
    starts_in: "Старт за",
    ends_at: "Завршава се у {t}",
    finished_at: "Завршено у {t}",
    elapsed: "Протекло",
    end: "Завршетак",
    duration: "Трајање",
    delay: "Одложени старт",
    none: "Искључено",
    temperature: "Температура",
    current: "Тренутно {v}",
    weight: "Тежина",
    level: "Степен",
    pyrolysis_level: "Степен пиролизе",
    probe: "Сонда",
    probe_target: "Температура језгра",
    today: "Данас",
    stop_confirm: "Заиста зауставити?",
    done_waiting: "Завршено у {t}: врата још нису отворена",
    starts_one: "{n} покретање",
    starts_few: "{n} покретања",
    starts_other: "{n} покретања",
    preheating: "Претходно загревање",
    last_cycle: "Последњи циклус",
    usage: "Потрошња",
    energy: "Енергија",
    water: "Вода",
    this_month: "Овај месец",
    since: "Од {d}",
    last_months: "Последњих 6 месеци",
    this_year: "Ова година",
    per_cycle: "Просек по циклусу",
    total: "Укупно",
    usage_none: "Статистика ће бити доступна након што Home Assistant забележи први циклус",
    usage_error: "Није могуће учитати статистику из Home Assistant-а",
    forecast_energy: "Енергија (релативно)",
    forecast_water: "Вода (релативно)",
    salt: "Со",
    rinse_aid: "Средство за испирање",
    supply: {
      empty: "Празно",
      nearly_empty: "Низак ниво",
      full: "У реду",
    },
    door: {
      open: "Врата су отворена",
      closed: "Врата су затворена",
      locked: "Врата су закључана",
      ajar: "Врата су одшкринута",
    },
    spin: "Центрифугирање",
    spin_off: "Без центрифугирања",
    cold: "Хладно",
    rpm: "{n} о/мин",
    rinse_plus: "Додатно испирање",
    pretreatment: "Припрема веша пре прања",
    pretreatment_values: {
      prewash: "Претпрање",
      handsoak: "Потапање",
    },
    soak_temperature: "Температура потапања",
    soak_duration: "Трајање потапања",
    steam_intensity: "Интензитет хигијенске паре",
    intensity: {
      middle: "Средње",
      high: "Високо",
    },
    multiple_soak: "Вишеструко потапање",
    stains: "Мрље",
    load_recommendation: "Препоручена количина веша",
    laundry_load: "Количина веша",
    drying_target: "Циљ сушења",
    drying_targets: {
      irondry: "Суво за пеглање",
      gentledry: "Благо сушење",
      cupboarddry: "Суво за орман",
      cupboarddryplus: "Суво за орман Плус",
      extradry: "Додатно сушење",
    },
    wrinkle_guard: "Заштита од гужвања",
    wrinkle_duration: "Трајање заштите од гужвања",
    app_program: "Програм изабран у апликацији",
    refresher: "Освежавање веша",
    refresher_values: {
      shirt1: "1 кошуља",
      shirt5: "5 кошуља",
      business: "Пословна одећа",
    },
    wash_spin: "Број обртаја центрифуге пре сушења",
    alert: {
      foam: "Откривено је превише пене",
      aborted: "Програм је прекинут",
      insert_food: "Ставите намирнице у рерну",
      turn_food: "Време је да окренете намирнице",
      preheat_done: "Претходно загревање је завршено",
      temp_high: "Температура рерне је превисока",
      confirm: "Потврдите радњу на апарату",
      open_door: "Отворите врата",
      close_door: "Затворите врата",
      power_outage: "Дошло је до нестанка струје - проверите програм",
      warm_water: "Нема довода топле воде",
      pump_blocked: "Циркулациона пумпа је блокирана",
      hob_overheated: "Плоча за кување се прегрејала",
      hob_electronics_hot: "Електроника плоче за кување се прегрејала",
      hob_time_limit: "Грејна зона је искључена након истека максималног времена рада",
      hob_voltage: "Проблем са напоном напајања",
      finished: "Програм је завршен",
      timer_done: "Истекло време тајмера",
      salt: "Допуните со",
      rinse_aid: "Допуните средство за испирање",
      reload: "Можете додати веш - паузирајте програм и отворите врата",
      reload_now: "Можете отворити врата и додати веш",
      error: "Апарат је пријавио грешку",
      drying_done: "Сушење је завршено",
      condensate: "Испразните посуду за кондензат",
      lint_filter: "Очистите филтер за влакна",
      self_cleaning: "Очистите модул за самочишћење",
      easyclean: "Очистите EasyClean филтер",
      refresher: "Допуните средство за освежавање веша",
      care_cycle: "Препоручује се програм неге",
      evaporator: "Испаривач је залеђен",
      aqua_stop: "Активиран је AquaStop: затворите славину и проверите цурење",
      drain_blocked: "Одводна пумпа је блокирана",
      draining: "Вода не може да се испумпа",
      water_pressure: "Притисак воде је пренизак",
      low_voltage: "Напон напајања је пренизак",
      calcified: "На грејачу воде има каменца",
      arm_blocked: "Прскалица је блокирана",
      arm_missing: "Прскалица није монтирана",
      arm_error: "Проблем са прскалицом",
      care: "Препоручује се нега машине",
      care_filter: "Препоручују се нега машине и чишћење филтера",
      smart_filter: "Очистите филтер",
      check_filter: "Проверите систем филтера",
      idos1_low: "Допуните i-DOS 1",
      idos2_low: "Допуните i-DOS 2",
      idos_defect: "i-DOS јединица је неисправна",
      idos_tray: "Затворите i-DOS фиоку",
      drum_clean: "Препоручује се чишћење бубња",
    },
    hint_remote_start: "Даљинско покретање је искључено - активирајте га на апарату да бисте покренули програм одавде",
    hint_close_door: "Затворите врата да бисте покренули програм",
    hint_start_unavailable: "Апарат тренутно не прихвата захтев за покретање. Проверите да ли су врата затворена и да ли је даљинско покретање укључено",
    hint_pick_starts: "Изаберите програм да бисте покренули рерну",
    hint_remote_off: "Даљинско управљање није активно",
    hint_local: "Апаратом се управља преко његових команди",
    child_lock: "Заштита за децу",
    zones: {
      FrontLeft: "Напред лево",
      Left: "Лева флексибилна зона",
      RearLeft: "Позади лево",
      RearRight: "Позади десно",
      Right: "Десна флексибилна зона",
      FrontRight: "Напред десно",
      Center: "Средина",
    },
    zone_mode: {
      off: "Искључено",
      active: "Укључено",
      residual: "Преостала топлота",
      unselectable: "Није могуће изабрати",
    },
    zones_all_off: "Све грејне зоне су искључене",
    power_level: "Степен снаге",
    keep_warm: "Одржавање топлоте",
    timer: "Тајмер",
    zone_start: "Укључи зону",
    zone_stop: "Искључи зону",
    zone_note: "Доступно када су плоча за кување и даљинско управљање укључени",
    zone_unsupported: "Грејне зоне се укључују и подешавају на самој плочи за кување",
    groups: {
      favorite: "Омиљени програми",
      heatingmode: "Начини загревања",
      microwave: "Микроталаси",
      dish_automatic: "Аутоматски програми",
      dish_recommendation: "Препоручена јела",
      cleaning: "Чишћење",
      subsequentmode: "После припреме јела",
      other: "Програми",
      beverage: "Класични напици",
      coffeeworld: "Coffee World",
      cleaningmodes: "Нега апарата",
    },
    favorite: "Омиљени програм {n}",
    microwave_power: "Микроталаси {w} W",
    microwave_max: "Максимална снага микроталаса",
    kitchen_timer: "Кухињски тајмер",
    kitchen_timer_start: "Покрени кухињски тајмер",
    kitchen_timer_cancel: "Откажи кухињски тајмер",
    phase: {
      None: "",
      PreRinse: "Претпрање",
      MainWash: "Главно прање",
      FinalRinse: "Завршно испирање",
      Drying: "Сушење",
      NoPhase: "",
      DetectingLoad: "Утврђивање количине веша",
      Heating: "Загревање",
      CoolingDown: "Хлађење",
      AdditionalCoolingDown: "Додатно хлађење",
      GuardingWrinkle: "Заштита од гужвања",
      IronDryReached: "Суво за пеглање",
      GentlyDryReached: "Благо сушење",
      CupboardDryReached: "Суво за орман",
      CupboardDryPlusReached: "Суво за орман Плус",
      ExtraDryReached: "Додатно сушење",
      SlightlyDampReached: "Благо влажно",
      CleaningHeatExchanger: "Чишћење измењивача топлоте",
      LaundryRefreshing: "Освежавање веша",
    },
    fridge: {
      fridge: "Фрижидер",
      freezer: "Замрзивач",
      chiller: "Зона свежине",
      chiller_left: "Лева зона свежине",
      chiller_right: "Десна зона свежине",
      mode: "Режим",
      humidity: "Влажност",
      dispenser: "Диспензер",
      door_alarm: "{zone}: врата су предуго отворена",
      temp_alarm: "{zone}: температура је превисока",
      filter_full: "Замените филтер за воду",
      filter_soon: "Филтер за воду је скоро истрошен",
      water_expired: "Вода у диспензеру је стара: источите малo",
      ice_expired: "Лед је стар: испразните посуду",
      ice_empty: "Посуда за лед је празна",
      water_filter: "Филтер за воду",
      defrost: "Одмрзавање",
      sabbath: "Сабат режим",
    },
    hood: {
      speed: "Брзина {n}",
      speeds: "Брзина",
      light_on: "Осветљење укључено",
      grease_filter: "Филтер за масноћу",
      carbon_filter: "Филтер са активним угљем",
      clean_grease_filter: "Очистите филтер за масноћу",
      change_carbon_filter: "Замените филтер са активним угљем",
      interval_times: "{on} укључено, {off} искључено",
      stops_at: "Искључује се у {t}",
      light_off: "Искључено",
    },
    coffee: {
      strength: "Јачина кафе",
      quantity: "Количина напитка",
      milk_ratio: "Удео млека",
      beverage: "Напитак",
      aroma: "Арома",
      size: "Величина",
      water_temperature: "Температура",
      water: "Вода",
      tray: "Посуда за капљање",
      bean_amount_values: {
        mild: "Блага",
        normal: "Нормална",
        strong: "Јака",
        verystrong: "Веома јака",
      },
      aroma_values: {
        fine: "Фина",
        balanced: "Уравнотежена",
        distinctive: "Изражена",
      },
      water_values: {
        full: "У реду",
        nearly_empty: "Низак ниво",
        empty: "Празно",
        not_inserted: "Није постављено",
      },
      tray_values: {
        ok: "У реду",
        full: "Пуно",
        not_inserted: "Није постављено",
      },
      phases: {
        startphase: "Покретање",
        preliminary: "Припрема",
        brewingunitmovesup: "Припрема",
        brewingunitmovesdown: "Припрема",
        grinding: "Млевење кафе у зрну",
        coffeebrewing: "Кување кафе",
        milkfroth: "Припрема млечне пене",
        warmmilk: "Загревање млека",
        hotwaterdispensing: "Точење вруће воде",
        rinsephase: "Испирање",
        cleanphase: "Чишћење",
        descalephase: "Уклањање каменца",
        cleaningmilksystem: "Чишћење система за млеко",
        beverageaborting: "Прекид припреме напитка",
      },
      care_steps: {
        empty_drip_tray: "Испразните посуду за капљање",
        empty_drip_tray_remove_container: "Испразните посуду за капљање и уклоните посуду",
        insert_cleaning_tablet: "Уметните таблету за чишћење",
        fill_descaler: "Сипајте средство за уклањање каменца у резервоар за воду",
        empty_milk_container: "Испразните посуду за млеко",
        place_container: "Поставите посуду испод излаза за напитке",
        clean_milk_container: "Очистите посуду за млеко",
        rinse_and_fill_water_tank: "Исперите и напуните резервоар за воду",
      },
      alert: {
        beans: "Допуните посуду за кафу у зрну",
        water_empty: "Напуните резервоар за воду",
        water_missing: "Поставите резервоар за воду",
        tray_full: "Испразните посуду за капљање",
        tray_missing: "Поставите посуду за капљање",
        brewing_unit_missing: "Уметните јединицу за кување",
        outlet_missing: "Поставите излаз за кафу",
        descale_due: "Потребно је уклањање каменца",
        descale_overdue: "Рок за уклањање каменца је истекао",
        descale_blocked: "Уклоните каменац из апарата да бисте наставили",
        calc_n_clean: "Потребан је Calc'n'Clean",
        cleaning: "Потребно је чишћење апарата",
        clean_brewing_unit: "Очистите јединицу за кување",
        water_filter: "Замените филтер за воду",
      },
    },
    no_device: "Изаберите апарат у уређивачу картице",
    device_missing: "Апарат није пронађен",
    editor: {
      device_id: "Апарат",
      name: "Назив",
      color: "Боја",
      hide_hero: "Компактни приказ",
      hide_settings: "Сакриј подешавања апарата",
      show_when_off: "Прикажи команде када је апарат искључен",
      show_temperature: "Прикажи температуру прања",
      show_forecast: "Прикажи прогнозу енергије и воде",
      show_today: "Прикажи данашње време рада",
      confirm_stop: "Питај пре заустављања",
      show_done_alert: "Прикажи подсетник о завршетку",
    },
    card: {
      washer: "Машина за прање веша",
      dryer: "Машина за сушење веша",
      dishwasher: "Машина за прање судова",
      oven: "Рерна",
      hob: "Индукциона плоча за кување",
      hood: "Аспиратор",
      coffee: "Апарат за кафу",
      fridge: "Фрижидер",
      description: "Приказ стања и управљање Bosch Home Connect апаратом",
    },
  },
  "sr-Latn": {
    op: {
      Inactive: "Neaktivno",
      Ready: "Spremno",
      DelayedStart: "Odloženi start",
      Run: "U toku",
      Pause: "Pauzirano",
      ActionRequired: "Potrebna radnja",
      Finished: "Završeno",
      Error: "Greška",
      Aborting: "Prekidanje",
    },
    off: "Isključeno",
    offline: "Nije povezano",
    offline_hint: "Aparat nije dostupan na mreži",
    program: "Program",
    choose_program: "Izaberite program",
    search: "Pretražite programe",
    no_results: "Nijedan program nije pronađen",
    start: "Pokreni",
    start_delayed: "Pokreni za {t}",
    pause: "Pauziraj",
    resume: "Nastavi",
    stop: "Zaustavi",
    acknowledge: "Potvrdi završetak",
    power_on: "Uključi",
    power: "Napajanje",
    settings: "Podešavanja aparata",
    estimated: "Procenjeno trajanje",
    remaining: "Preostalo",
    starts_in: "Start za",
    ends_at: "Završava se u {t}",
    finished_at: "Završeno u {t}",
    elapsed: "Proteklo",
    end: "Završetak",
    duration: "Trajanje",
    delay: "Odloženi start",
    none: "Isključeno",
    temperature: "Temperatura",
    current: "Trenutno {v}",
    weight: "Težina",
    level: "Stepen",
    pyrolysis_level: "Stepen pirolize",
    probe: "Sonda",
    probe_target: "Temperatura jezgra",
    today: "Danas",
    stop_confirm: "Zaista zaustaviti?",
    done_waiting: "Završeno u {t}: vrata još nisu otvorena",
    starts_one: "{n} pokretanje",
    starts_few: "{n} pokretanja",
    starts_other: "{n} pokretanja",
    preheating: "Prethodno zagrevanje",
    last_cycle: "Poslednji ciklus",
    usage: "Potrošnja",
    energy: "Energija",
    water: "Voda",
    this_month: "Ovaj mesec",
    since: "Od {d}",
    last_months: "Poslednjih 6 meseci",
    this_year: "Ova godina",
    per_cycle: "Prosek po ciklusu",
    total: "Ukupno",
    usage_none: "Statistika će biti dostupna nakon što Home Assistant zabeleži prvi ciklus",
    usage_error: "Nije moguće učitati statistiku iz Home Assistant-a",
    forecast_energy: "Energija (relativno)",
    forecast_water: "Voda (relativno)",
    salt: "So",
    rinse_aid: "Sredstvo za ispiranje",
    supply: {
      empty: "Prazno",
      nearly_empty: "Nizak nivo",
      full: "U redu",
    },
    door: {
      open: "Vrata su otvorena",
      closed: "Vrata su zatvorena",
      locked: "Vrata su zaključana",
      ajar: "Vrata su odškrinuta",
    },
    spin: "Centrifugiranje",
    spin_off: "Bez centrifugiranja",
    cold: "Hladno",
    rpm: "{n} o/min",
    rinse_plus: "Dodatno ispiranje",
    pretreatment: "Priprema veša pre pranja",
    pretreatment_values: {
      prewash: "Pretpranje",
      handsoak: "Potapanje",
    },
    soak_temperature: "Temperatura potapanja",
    soak_duration: "Trajanje potapanja",
    steam_intensity: "Intenzitet higijenske pare",
    intensity: {
      middle: "Srednje",
      high: "Visoko",
    },
    multiple_soak: "Višestruko potapanje",
    stains: "Mrlje",
    load_recommendation: "Preporučena količina veša",
    laundry_load: "Količina veša",
    drying_target: "Cilj sušenja",
    drying_targets: {
      irondry: "Suvo za peglanje",
      gentledry: "Blago sušenje",
      cupboarddry: "Suvo za orman",
      cupboarddryplus: "Suvo za orman Plus",
      extradry: "Dodatno sušenje",
    },
    wrinkle_guard: "Zaštita od gužvanja",
    wrinkle_duration: "Trajanje zaštite od gužvanja",
    app_program: "Program izabran u aplikaciji",
    refresher: "Osvežavanje veša",
    refresher_values: {
      shirt1: "1 košulja",
      shirt5: "5 košulja",
      business: "Poslovna odeća",
    },
    wash_spin: "Broj obrtaja centrifuge pre sušenja",
    alert: {
      foam: "Otkriveno je previše pene",
      aborted: "Program je prekinut",
      insert_food: "Stavite namirnice u rernu",
      turn_food: "Vreme je da okrenete namirnice",
      preheat_done: "Prethodno zagrevanje je završeno",
      temp_high: "Temperatura rerne je previsoka",
      confirm: "Potvrdite radnju na aparatu",
      open_door: "Otvorite vrata",
      close_door: "Zatvorite vrata",
      power_outage: "Došlo je do nestanka struje - proverite program",
      warm_water: "Nema dovoda tople vode",
      pump_blocked: "Cirkulaciona pumpa je blokirana",
      hob_overheated: "Ploča za kuvanje se pregrejala",
      hob_electronics_hot: "Elektronika ploče za kuvanje se pregrejala",
      hob_time_limit: "Grejna zona je isključena nakon isteka maksimalnog vremena rada",
      hob_voltage: "Problem sa naponom napajanja",
      finished: "Program je završen",
      timer_done: "Isteklo vreme tajmera",
      salt: "Dopunite so",
      rinse_aid: "Dopunite sredstvo za ispiranje",
      reload: "Možete dodati veš - pauzirajte program i otvorite vrata",
      reload_now: "Možete otvoriti vrata i dodati veš",
      error: "Aparat je prijavio grešku",
      drying_done: "Sušenje je završeno",
      condensate: "Ispraznite posudu za kondenzat",
      lint_filter: "Očistite filter za vlakna",
      self_cleaning: "Očistite modul za samočišćenje",
      easyclean: "Očistite EasyClean filter",
      refresher: "Dopunite sredstvo za osvežavanje veša",
      care_cycle: "Preporučuje se program nege",
      evaporator: "Isparivač je zaleđen",
      aqua_stop: "Aktiviran je AquaStop: zatvorite slavinu i proverite curenje",
      drain_blocked: "Odvodna pumpa je blokirana",
      draining: "Voda ne može da se ispumpa",
      water_pressure: "Pritisak vode je prenizak",
      low_voltage: "Napon napajanja je prenizak",
      calcified: "Na grejaču vode ima kamenca",
      arm_blocked: "Prskalica je blokirana",
      arm_missing: "Prskalica nije montirana",
      arm_error: "Problem sa prskalicom",
      care: "Preporučuje se nega mašine",
      care_filter: "Preporučuju se nega mašine i čišćenje filtera",
      smart_filter: "Očistite filter",
      check_filter: "Proverite sistem filtera",
      idos1_low: "Dopunite i-DOS 1",
      idos2_low: "Dopunite i-DOS 2",
      idos_defect: "i-DOS jedinica je neispravna",
      idos_tray: "Zatvorite i-DOS fioku",
      drum_clean: "Preporučuje se čišćenje bubnja",
    },
    hint_remote_start: "Daljinsko pokretanje je isključeno - aktivirajte ga na aparatu da biste pokrenuli program odavde",
    hint_close_door: "Zatvorite vrata da biste pokrenuli program",
    hint_start_unavailable: "Aparat trenutno ne prihvata zahtev za pokretanje. Proverite da li su vrata zatvorena i da li je daljinsko pokretanje uključeno",
    hint_pick_starts: "Izaberite program da biste pokrenuli rernu",
    hint_remote_off: "Daljinsko upravljanje nije aktivno",
    hint_local: "Aparatom se upravlja preko njegovih komandi",
    child_lock: "Zaštita za decu",
    zones: {
      FrontLeft: "Napred levo",
      Left: "Leva fleksibilna zona",
      RearLeft: "Pozadi levo",
      RearRight: "Pozadi desno",
      Right: "Desna fleksibilna zona",
      FrontRight: "Napred desno",
      Center: "Sredina",
    },
    zone_mode: {
      off: "Isključeno",
      active: "Uključeno",
      residual: "Preostala toplota",
      unselectable: "Nije moguće izabrati",
    },
    zones_all_off: "Sve grejne zone su isključene",
    power_level: "Stepen snage",
    keep_warm: "Održavanje toplote",
    timer: "Tajmer",
    zone_start: "Uključi zonu",
    zone_stop: "Isključi zonu",
    zone_note: "Dostupno kada su ploča za kuvanje i daljinsko upravljanje uključeni",
    zone_unsupported: "Grejne zone se uključuju i podešavaju na samoj ploči za kuvanje",
    groups: {
      favorite: "Omiljeni programi",
      heatingmode: "Načini zagrevanja",
      microwave: "Mikrotalasi",
      dish_automatic: "Automatski programi",
      dish_recommendation: "Preporučena jela",
      cleaning: "Čišćenje",
      subsequentmode: "Posle pripreme jela",
      other: "Programi",
      beverage: "Klasični napici",
      coffeeworld: "Coffee World",
      cleaningmodes: "Nega aparata",
    },
    favorite: "Omiljeni program {n}",
    microwave_power: "Mikrotalasi {w} W",
    microwave_max: "Maksimalna snaga mikrotalasa",
    kitchen_timer: "Kuhinjski tajmer",
    kitchen_timer_start: "Pokreni kuhinjski tajmer",
    kitchen_timer_cancel: "Otkaži kuhinjski tajmer",
    phase: {
      None: "",
      PreRinse: "Pretpranje",
      MainWash: "Glavno pranje",
      FinalRinse: "Završno ispiranje",
      Drying: "Sušenje",
      NoPhase: "",
      DetectingLoad: "Utvrđivanje količine veša",
      Heating: "Zagrevanje",
      CoolingDown: "Hlađenje",
      AdditionalCoolingDown: "Dodatno hlađenje",
      GuardingWrinkle: "Zaštita od gužvanja",
      IronDryReached: "Suvo za peglanje",
      GentlyDryReached: "Blago sušenje",
      CupboardDryReached: "Suvo za orman",
      CupboardDryPlusReached: "Suvo za orman Plus",
      ExtraDryReached: "Dodatno sušenje",
      SlightlyDampReached: "Blago vlažno",
      CleaningHeatExchanger: "Čišćenje izmenjivača toplote",
      LaundryRefreshing: "Osvežavanje veša",
    },
    fridge: {
      fridge: "Frižider",
      freezer: "Zamrzivač",
      chiller: "Zona svežine",
      chiller_left: "Leva zona svežine",
      chiller_right: "Desna zona svežine",
      mode: "Režim",
      humidity: "Vlažnost",
      dispenser: "Dispenzer",
      door_alarm: "{zone}: vrata su predugo otvorena",
      temp_alarm: "{zone}: temperatura je previsoka",
      filter_full: "Zamenite filter za vodu",
      filter_soon: "Filter za vodu je skoro istrošen",
      water_expired: "Voda u dispenzeru je stara: istočite malo",
      ice_expired: "Led je star: ispraznite posudu",
      ice_empty: "Posuda za led je prazna",
      water_filter: "Filter za vodu",
      defrost: "Odmrzavanje",
      sabbath: "Sabat režim",
    },
    hood: {
      speed: "Brzina {n}",
      speeds: "Brzina",
      light_on: "Osvetljenje uključeno",
      grease_filter: "Filter za masnoću",
      carbon_filter: "Filter sa aktivnim ugljem",
      clean_grease_filter: "Očistite filter za masnoću",
      change_carbon_filter: "Zamenite filter sa aktivnim ugljem",
      interval_times: "{on} uključeno, {off} isključeno",
      stops_at: "Isključuje se u {t}",
      light_off: "Isključeno",
    },
    coffee: {
      strength: "Jačina kafe",
      quantity: "Količina napitka",
      milk_ratio: "Udeo mleka",
      beverage: "Napitak",
      aroma: "Aroma",
      size: "Veličina",
      water_temperature: "Temperatura",
      water: "Voda",
      tray: "Posuda za kapljanje",
      bean_amount_values: {
        mild: "Blaga",
        normal: "Normalna",
        strong: "Jaka",
        verystrong: "Veoma jaka",
      },
      aroma_values: {
        fine: "Fina",
        balanced: "Uravnotežena",
        distinctive: "Izražena",
      },
      water_values: {
        full: "U redu",
        nearly_empty: "Nizak nivo",
        empty: "Prazno",
        not_inserted: "Nije postavljeno",
      },
      tray_values: {
        ok: "U redu",
        full: "Puno",
        not_inserted: "Nije postavljeno",
      },
      phases: {
        startphase: "Pokretanje",
        preliminary: "Priprema",
        brewingunitmovesup: "Priprema",
        brewingunitmovesdown: "Priprema",
        grinding: "Mlevenje kafe u zrnu",
        coffeebrewing: "Kuvanje kafe",
        milkfroth: "Priprema mlečne pene",
        warmmilk: "Zagrevanje mleka",
        hotwaterdispensing: "Točenje vruće vode",
        rinsephase: "Ispiranje",
        cleanphase: "Čišćenje",
        descalephase: "Uklanjanje kamenca",
        cleaningmilksystem: "Čišćenje sistema za mleko",
        beverageaborting: "Prekid pripreme napitka",
      },
      care_steps: {
        empty_drip_tray: "Ispraznite posudu za kapljanje",
        empty_drip_tray_remove_container: "Ispraznite posudu za kapljanje i uklonite posudu",
        insert_cleaning_tablet: "Umetnite tabletu za čišćenje",
        fill_descaler: "Sipajte sredstvo za uklanjanje kamenca u rezervoar za vodu",
        empty_milk_container: "Ispraznite posudu za mleko",
        place_container: "Postavite posudu ispod izlaza za napitke",
        clean_milk_container: "Očistite posudu za mleko",
        rinse_and_fill_water_tank: "Isperite i napunite rezervoar za vodu",
      },
      alert: {
        beans: "Dopunite posudu za kafu u zrnu",
        water_empty: "Napunite rezervoar za vodu",
        water_missing: "Postavite rezervoar za vodu",
        tray_full: "Ispraznite posudu za kapljanje",
        tray_missing: "Postavite posudu za kapljanje",
        brewing_unit_missing: "Umetnite jedinicu za kuvanje",
        outlet_missing: "Postavite izlaz za kafu",
        descale_due: "Potrebno je uklanjanje kamenca",
        descale_overdue: "Rok za uklanjanje kamenca je istekao",
        descale_blocked: "Uklonite kamenac iz aparata da biste nastavili",
        calc_n_clean: "Potreban je Calc'n'Clean",
        cleaning: "Potrebno je čišćenje aparata",
        clean_brewing_unit: "Očistite jedinicu za kuvanje",
        water_filter: "Zamenite filter za vodu",
      },
    },
    no_device: "Izaberite aparat u uređivaču kartice",
    device_missing: "Aparat nije pronađen",
    editor: {
      device_id: "Aparat",
      name: "Naziv",
      color: "Boja",
      hide_hero: "Kompaktni prikaz",
      hide_settings: "Sakrij podešavanja aparata",
      show_when_off: "Prikaži komande kada je aparat isključen",
      show_temperature: "Prikaži temperaturu pranja",
      show_forecast: "Prikaži prognozu energije i vode",
      show_today: "Prikaži današnje vreme rada",
      confirm_stop: "Pitaj pre zaustavljanja",
      show_done_alert: "Prikaži podsetnik o završetku",
    },
    card: {
      washer: "Mašina za pranje veša",
      dryer: "Mašina za sušenje veša",
      dishwasher: "Mašina za pranje sudova",
      oven: "Rerna",
      hob: "Indukciona ploča za kuvanje",
      hood: "Aspirator",
      coffee: "Aparat za kafu",
      fridge: "Frižider",
      description: "Prikaz stanja i upravljanje Bosch Home Connect aparatom",
    },
  },
};

// Program names: the integration doesn't translate all of them, so the cards ship their own.
// The key is the last meaningful part of the program (see programInfo).
const PROGRAM_LABELS = {
  it: {
    // Washer
    cotton: "Cotone",
    darkwash: "Capi scuri",
    delicatessilk: "Delicati/Seta",
    delicatessilkmp: "Delicati/Seta MP",
    drumclean70: "Pulizia cesto 70°",
    easycare: "Sintetici",
    goldencycle: "Golden Cycle",
    eco4060: "Eco 40-60",
    mix: "Misti",
    outdoor: "Outdoor",
    rinse: "Risciacquo",
    sensitive: "Sensitive",
    shirtsblouses: "Camicie",
    sportfitness: "Sport/Fitness",
    spindrain: "Centrifuga/Scarico",
    steaming: "Vapore",
    super1530: "Super 15'/30'",
    wool: "Lana",
    // Dryer, as the Home Connect app names them
    "dryer:bedlinens": "Lenzuola",
    "dryer:coldrefresh": "Refresh freddo",
    "dryer:connecteddry": "Smart Dry",
    "dryer:delicates": "Delicati",
    "dryer:depthcare": "Manutenzione: Cura profonda",
    "dryer:downfeathers": "Piumini",
    "dryer:mix": "Carico misto",
    "dryer:cottoneco": "Eco",
    "dryer:ecocottoneu23": "Eco",
    "dryer:hygiene": "Allergy Plus",
    "dryer:inbasket": "Lana con cestello",
    "dryer:inbasketplushtoys": "Peluches con cestello",
    "dryer:jeans": "Jeans",
    "dryer:pillow": "Piumini",
    "dryer:quickcare": "Manutenzione: Cura rapida",
    "dryer:shirtblouses": "Camicie",
    "dryer:silentdry": "Silent dry",
    "dryer:sportswear": "Sport/Fitness",
    "dryer:super40": "Rapido 40 min.",
    "dryer:synthetic": "Sintetici",
    "dryer:timecold": "Programma a tempo a freddo",
    "dryer:timewarm": "Programma a tempo caldo",
    "dryer:towels": "Asciugamani",
    "dryer:waterproof": "Impermeabilizzazione",
    "dryer:woolfinish": "Lana finish",
    // Dishwasher
    auto1: "Auto 35-45°",
    auto2: "Auto 45-65°",
    auto3: "Auto 65-75°",
    eco50: "Eco 50°",
    glas40: "Bicchieri 40°",
    intensiv70: "Intensivo 70°",
    intensivpower: "Intensivo Plus 70°",
    kurz60: "Express 60°",
    machinecare: "Manutenzione",
    mixedload: "Carico misto",
    nightwash: "Silenzioso 50°",
    prerinse: "Prelavaggio",
    quick45: "Rapido 45°",
    quick65: "Rapido 65°",
    quickd: "Lavaggio e asciugatura rapidi",
    super60: "Super 60°",
    // Neff calls some of them otherwise
    "neff:glas40": "Glass 40°",
    "neff:intensivpower": "Chef 70°",
    "neff:kurz60": "Classic 60°",
    // Oven, heating modes
    "2dhotair": "Aria calda 2D",
    "3dhotair": "Aria calda 3D",
    airfry: "Air Fry",
    bottomheating: "Calore inferiore",
    defrost: "Scongelamento",
    grilllargearea: "Grill superficie grande",
    grillsmallarea: "Grill superficie piccola",
    hotairgentle: "Aria calda delicata",
    hotairgrilling: "Grill ventilato",
    keepwarm: "Mantenere in caldo",
    letrest: "Riposo",
    pizzasetting: "Funzione pizza",
    preheating: "Preriscaldamento",
    preheatovenware: "Preriscaldare le stoviglie",
    slowcook: "Cottura lenta",
    topbottomheating: "Statico",
    topbottomheatingeco: "Statico eco",
    // Oven, cleaning
    drying: "Asciugatura",
    easyclean: "EasyClean",
    pyrolysis: "Pirolisi",
    // Oven, after cooking
    "subsequentmode:continuecooking": "Continua la cottura",
    "subsequentmode:keepwarm": "Mantieni in caldo",
    "subsequentmode:leavetorest": "Lascia riposare",
    "subsequentmode:startbaking": "Avvia la cottura",
    // Oven, dishes
    belly: "Pancetta di maiale",
    bonelesslegoflambmedium: "Cosciotto d'agnello disossato, medio",
    bonelessporkneckjoint: "Coppa di maiale disossata",
    gooselegs: "Cosce d'oca",
    jointofporkwithcracklingegshoulder: "Spalla di maiale con cotenna",
    jointofveallean: "Arrosto di vitello magro",
    jointofvealmarbled: "Arrosto di vitello marezzato",
    legoflambonthebonewelldone: "Cosciotto d'agnello con osso, ben cotto",
    meatloafmadefromfreshmincedmeat: "Polpettone",
    pavlova: "Pavlova",
    potroastedbeef: "Brasato di manzo",
    roastporkloin: "Lombata di maiale arrosto",
    sirloinmedium: "Controfiletto, medio",
    sirloinrare: "Controfiletto, al sangue",
    slowroastjoint: "Arrosto a bassa temperatura",
    stewwithmeat: "Spezzatino di carne",
    stewwithvegetables: "Stufato di verdure",
    turkeybreast: "Petto di tacchino",
    unstuffedduck: "Anatra non farcita",
    unstuffedsmallturkey: "Tacchino piccolo non farcito",
    vealossobuco: "Ossobuco di vitello",
    bakesavouryfreshcookedingredients: "Sformato salato",
    bonlessrolledshoulder: "Spalla arrotolata disossata",
    rolledshoulderwithoutbone: "Spalla arrotolata disossata",
    chickenparts: "Pezzi di pollo",
    chips: "Patatine",
    freshlasagne: "Lasagne fresche",
    fruitcrumble: "Crumble di frutta",
    halvedchicken: "Mezzo pollo",
    loinjoint: "Arrosto di lombo",
    muffins: "Muffin",
    partcookedbreadrollsorbaguette: "Panini o baguette precotti",
    pizzathickcrust1slicefrozen: "Pizza alta surgelata",
    pizzathincrust1slice: "Pizza sottile",
    porkroast: "Arrosto di maiale",
    potatogratinrawingredients4cmdeep: "Gratin di patate",
    roastwholefish: "Pesce intero al forno",
    scones: "Scones",
    topsideandtoprump: "Girello e scamone",
    turkeycrownbritishstyle: "Petto di tacchino all'inglese",
    wholebakedpotatoes: "Patate intere al forno",
    beefroulade: "Involtini di manzo",
    bonelesslegoflambwelldone: "Cosciotto d'agnello disossato, ben cotto",
    bonelesslegofvenison: "Cosciotto di cervo disossato",
    frozendeeppanpizza: "Pizza alta surgelata",
    frozenlasagne: "Lasagne surgelate",
    frozenthincrustpizza: "Pizza sottile surgelata",
    goulash: "Gulasch",
    jointofporkwithcrackling: "Arrosto di maiale con cotenna",
    pastabake: "Pasta al forno",
    pommesfrites: "Patatine fritte",
    porkneckjoint: "Coppa di maiale",
    potatogratin: "Gratin di patate",
    unstuffedgoose: "Oca non farcita",
    wholefish: "Pesce intero",
    wholerabbit: "Coniglio intero",
    // Oven with microwave, dishes
    boiledpotatoes: "Patate lesse",
    defrostfishfillet: "Scongelare filetti di pesce",
    lasagnefrozen: "Lasagne surgelate",
    longgrainrice: "Riso a chicco lungo",
    pizzawiththinbaseonepizza: "Pizza sottile",
    roastjoint: "Arrosto",
    unstuffedchicken: "Pollo non farcito",
    vegetablesfresh: "Verdure fresche",
    vegetablesfrozen: "Verdure surgelate",
    // Hob
    powerlevelmode: "Livello di potenza",
    // Hood
    hood_venting: "Ventilazione",
    hood_interval: "Intervallo",
    hood_delayedshutoff: "Spegnimento ritardato",
    hood_automatic: "Automatico",
    // Coffee machine: the names of Coffee World stay the same in every language
    "beverage:caffegrande": "Caffè grande",
    "beverage:caffelatte": "Caffellatte",
    "beverage:cappuccino": "Cappuccino",
    "beverage:coffee": "Caffè",
    "beverage:espresso": "Espresso",
    "beverage:espressodoppio": "Espresso doppio",
    "beverage:espressomacchiato": "Espresso macchiato",
    "beverage:hotwater": "Acqua calda",
    "beverage:lattemacchiato": "Latte macchiato",
    "beverage:milkfroth": "Schiuma di latte",
    "beverage:ristretto": "Ristretto",
    "beverage:warmmilk": "Latte caldo",
    "beverage:xlcoffee": "Caffè XL",
    "cleaningmodes:calcnclean": "Calc'n'Clean",
    "cleaningmodes:clean": "Pulizia",
    "cleaningmodes:cleanbrewingunitmanually": "Pulizia dell'unità di infusione",
    "cleaningmodes:cleanbrewingunitmanuallydetailed": "Pulizia guidata dell'unità di infusione",
    "cleaningmodes:cleanoutletmanually": "Pulizia dell'erogatore",
    "cleaningmodes:descale": "Decalcificazione",
    "cleaningmodes:frostprotection": "Protezione antigelo",
    "cleaningmodes:removewaterfilter": "Rimozione del filtro dell'acqua",
    "cleaningmodes:replacewaterfilter": "Sostituzione del filtro dell'acqua",
    "cleaningmodes:rinsemilksystem": "Risciacquo del sistema latte",
  },
  en: {
    cotton: "Cotton",
    darkwash: "Dark wash",
    delicatessilk: "Delicates/Silk",
    delicatessilkmp: "Delicates/Silk MP",
    drumclean70: "Drum clean 70°",
    easycare: "Easy-care",
    goldencycle: "Golden Cycle",
    eco4060: "Eco 40-60",
    mix: "Mixed load",
    outdoor: "Outdoor",
    rinse: "Rinse",
    sensitive: "Sensitive",
    shirtsblouses: "Shirts",
    sportfitness: "Sportswear",
    spindrain: "Spin/Drain",
    steaming: "Steam",
    super1530: "Super 15'/30'",
    wool: "Wool",
    "dryer:bedlinens": "Bed linen",
    "dryer:coldrefresh": "Cold refresh",
    "dryer:connecteddry": "Connected Dry",
    "dryer:delicates": "Delicates",
    "dryer:depthcare": "Maintenance: Deep care",
    "dryer:downfeathers": "Down",
    "dryer:cottoneco": "Eco cotton",
    "dryer:ecocottoneu23": "Eco cotton",
    "dryer:hygiene": "Hygiene",
    "dryer:inbasket": "Wool basket",
    "dryer:inbasketplushtoys": "Soft toys in basket",
    "dryer:jeans": "Jeans",
    "dryer:pillow": "Pillows",
    "dryer:quickcare": "Maintenance: Quick care",
    "dryer:shirtblouses": "Shirts",
    "dryer:silentdry": "Silent Dry",
    "dryer:sportswear": "Sportswear",
    "dryer:super40": "Super 40'",
    "dryer:synthetic": "Synthetics",
    "dryer:timecold": "Time cold",
    "dryer:timewarm": "Time warm",
    "dryer:towels": "Towels",
    "dryer:waterproof": "Waterproofing",
    "dryer:woolfinish": "Wool finish",
    auto1: "Auto 35-45°",
    auto2: "Auto 45-65°",
    auto3: "Auto 65-75°",
    eco50: "Eco 50°",
    glas40: "Glass 40°",
    intensiv70: "Intensive 70°",
    intensivpower: "Intensive Power",
    kurz60: "Short 60°",
    machinecare: "Machine care",
    mixedload: "Mixed load",
    nightwash: "Night wash",
    prerinse: "Pre-rinse",
    quick45: "Quick 45°",
    quick65: "Quick 65°",
    quickd: "Quick D",
    super60: "Super 60°",
    "2dhotair": "2D hot air",
    "3dhotair": "3D hot air",
    airfry: "Air fry",
    bottomheating: "Bottom heat",
    defrost: "Defrost",
    grilllargearea: "Full surface grill",
    grillsmallarea: "Centre surface grill",
    hotairgentle: "Hot air gentle",
    hotairgrilling: "Hot air grilling",
    keepwarm: "Keep warm",
    letrest: "Let rest",
    pizzasetting: "Pizza setting",
    preheating: "Preheating",
    preheatovenware: "Preheat ovenware",
    slowcook: "Slow cook",
    topbottomheating: "Top/bottom heat",
    topbottomheatingeco: "Top/bottom heat eco",
    drying: "Drying",
    easyclean: "EasyClean",
    pyrolysis: "Pyrolysis",
    "subsequentmode:continuecooking": "Continue cooking",
    "subsequentmode:keepwarm": "Keep warm",
    "subsequentmode:leavetorest": "Leave to rest",
    "subsequentmode:startbaking": "Start baking",
    belly: "Pork belly",
    bonelesslegoflambmedium: "Boneless leg of lamb, medium",
    bonelessporkneckjoint: "Boneless pork neck joint",
    gooselegs: "Goose legs",
    jointofporkwithcracklingegshoulder: "Pork shoulder with crackling",
    jointofveallean: "Lean joint of veal",
    jointofvealmarbled: "Marbled joint of veal",
    legoflambonthebonewelldone: "Leg of lamb on the bone, well done",
    meatloafmadefromfreshmincedmeat: "Meatloaf",
    pavlova: "Pavlova",
    potroastedbeef: "Pot-roasted beef",
    roastporkloin: "Roast pork loin",
    sirloinmedium: "Sirloin, medium",
    sirloinrare: "Sirloin, rare",
    slowroastjoint: "Slow roast joint",
    stewwithmeat: "Meat stew",
    stewwithvegetables: "Vegetable stew",
    turkeybreast: "Turkey breast",
    unstuffedduck: "Unstuffed duck",
    unstuffedsmallturkey: "Unstuffed small turkey",
    vealossobuco: "Veal ossobuco",
    bakesavouryfreshcookedingredients: "Savoury bake",
    bonlessrolledshoulder: "Boneless rolled shoulder",
    rolledshoulderwithoutbone: "Boneless rolled shoulder",
    chickenparts: "Chicken pieces",
    chips: "Chips",
    freshlasagne: "Fresh lasagne",
    fruitcrumble: "Fruit crumble",
    halvedchicken: "Halved chicken",
    loinjoint: "Loin joint",
    muffins: "Muffins",
    partcookedbreadrollsorbaguette: "Part-baked rolls or baguette",
    pizzathickcrust1slicefrozen: "Frozen thick-crust pizza",
    pizzathincrust1slice: "Thin-crust pizza",
    porkroast: "Pork roast",
    potatogratinrawingredients4cmdeep: "Potato gratin",
    roastwholefish: "Whole roast fish",
    scones: "Scones",
    topsideandtoprump: "Topside and top rump",
    turkeycrownbritishstyle: "Turkey crown",
    wholebakedpotatoes: "Whole baked potatoes",
    beefroulade: "Beef roulade",
    bonelesslegoflambwelldone: "Boneless leg of lamb, well done",
    bonelesslegofvenison: "Boneless leg of venison",
    frozendeeppanpizza: "Frozen deep-pan pizza",
    frozenlasagne: "Frozen lasagne",
    frozenthincrustpizza: "Frozen thin-crust pizza",
    goulash: "Goulash",
    jointofporkwithcrackling: "Joint of pork with crackling",
    pastabake: "Pasta bake",
    pommesfrites: "French fries",
    porkneckjoint: "Pork neck joint",
    potatogratin: "Potato gratin",
    unstuffedgoose: "Unstuffed goose",
    wholefish: "Whole fish",
    wholerabbit: "Whole rabbit",
    // Oven with microwave, dishes
    boiledpotatoes: "Boiled potatoes",
    defrostfishfillet: "Defrost fish fillets",
    lasagnefrozen: "Frozen lasagne",
    longgrainrice: "Long-grain rice",
    pizzawiththinbaseonepizza: "Thin-crust pizza",
    roastjoint: "Roast joint",
    unstuffedchicken: "Unstuffed chicken",
    vegetablesfresh: "Fresh vegetables",
    vegetablesfrozen: "Frozen vegetables",
    powerlevelmode: "Power level",
    // Hood
    hood_venting: "Venting",
    hood_interval: "Interval",
    hood_delayedshutoff: "Delayed shut-off",
    hood_automatic: "Automatic",
    // Coffee machine: the names of Coffee World stay the same in every language
    "beverage:caffegrande": "Caffè Grande",
    "beverage:caffelatte": "Caffè Latte",
    "beverage:cappuccino": "Cappuccino",
    "beverage:coffee": "Coffee",
    "beverage:espresso": "Espresso",
    "beverage:espressodoppio": "Espresso Doppio",
    "beverage:espressomacchiato": "Espresso Macchiato",
    "beverage:hotwater": "Hot Water",
    "beverage:lattemacchiato": "Latte Macchiato",
    "beverage:milkfroth": "Milk Froth",
    "beverage:ristretto": "Ristretto",
    "beverage:warmmilk": "Warm Milk",
    "beverage:xlcoffee": "XL Coffee",
    "coffeeworld:americano": "Americano",
    "coffeeworld:blackeye": "Black Eye",
    "coffeeworld:cafeaulait": "Café au Lait",
    "coffeeworld:cafeconleche": "Café con Leche",
    "coffeeworld:cafecortado": "Café Cortado",
    "coffeeworld:coldbrew": "Cold Brew",
    "coffeeworld:coldbrewmacchiato": "Cold Brew Macchiato",
    "coffeeworld:cortado": "Cortado",
    "coffeeworld:deadeye": "Dead Eye",
    "coffeeworld:doppio": "Doppio",
    "coffeeworld:flatwhite": "Flat White",
    "coffeeworld:galao": "Galão",
    "coffeeworld:garoto": "Garoto",
    "coffeeworld:grosserbrauner": "Großer Brauner",
    "coffeeworld:kaapi": "Kaapi",
    "coffeeworld:kleinerbrauner": "Kleiner Brauner",
    "coffeeworld:koffieverkeerd": "Koffie Verkeerd",
    "coffeeworld:redeye": "Red Eye",
    "coffeeworld:slowbrew": "Slow Brew",
    "coffeeworld:verlaengerter": "Verlängerter",
    "coffeeworld:verlaengerterbraun": "Verlängerter Braun",
    "coffeeworld:wienermelange": "Wiener Melange",
    "cleaningmodes:calcnclean": "Calc'n'Clean",
    "cleaningmodes:clean": "Cleaning",
    "cleaningmodes:cleanbrewingunitmanually": "Clean the brewing unit",
    "cleaningmodes:cleanbrewingunitmanuallydetailed": "Clean the brewing unit, step by step",
    "cleaningmodes:cleanoutletmanually": "Clean the outlet",
    "cleaningmodes:descale": "Descaling",
    "cleaningmodes:frostprotection": "Frost protection",
    "cleaningmodes:removewaterfilter": "Remove the water filter",
    "cleaningmodes:replacewaterfilter": "Replace the water filter",
    "cleaningmodes:rinsemilksystem": "Rinse the milk system",
  },
  de: {
    cotton: "Baumwolle",
    darkwash: "Jeans/Dunkle Wäsche",
    delicatessilk: "Fein/Seide",
    delicatessilkmp: "Anti-Mikroplastik",
    drumclean70: "Trommelreinigung 70°",
    easycare: "Pflegeleicht",
    goldencycle: "Golden Cycle",
    eco4060: "Eco 40-60",
    mix: "Mix",
    outdoor: "Outdoor",
    rinse: "Spülen",
    sensitive: "Sensitiv",
    shirtsblouses: "Hemden/Blusen",
    sportfitness: "Sportbekleidung",
    spindrain: "Schleudern/Abpumpen",
    steaming: "Dampf",
    super1530: "Super 15'/30'",
    wool: "Wolle",
    "dryer:bedlinens": "Bettwäsche",
    "dryer:coldrefresh": "Kalt auffrischen",
    "dryer:connecteddry": "Connected Dry",
    "dryer:delicates": "Feinwäsche",
    "dryer:depthcare": "Wartung: Tiefenpflege",
    "dryer:downfeathers": "Daunen",
    "dryer:cottoneco": "Baumwolle Eco",
    "dryer:ecocottoneu23": "Baumwolle Eco",
    "dryer:hygiene": "Hygiene",
    "dryer:inbasket": "Wollkorb",
    "dryer:inbasketplushtoys": "Kuscheltiere im Korb",
    "dryer:jeans": "Jeans",
    "dryer:pillow": "Kopfkissen",
    "dryer:quickcare": "Wartung: Schnellpflege",
    "dryer:shirtblouses": "Hemden/Blusen",
    "dryer:silentdry": "Silent Dry",
    "dryer:sportswear": "Sportbekleidung",
    "dryer:super40": "Super 40'",
    "dryer:synthetic": "Pflegeleicht",
    "dryer:timecold": "Zeitprogramm kalt",
    "dryer:timewarm": "Zeitprogramm warm",
    "dryer:towels": "Handtücher",
    "dryer:waterproof": "Imprägnieren",
    "dryer:woolfinish": "Wolle finish",
    auto1: "Auto 35-45°",
    auto2: "Auto 45-65°",
    auto3: "Auto 65-75°",
    eco50: "Eco 50°",
    glas40: "Glas 40°",
    intensiv70: "Intensiv 70°",
    intensivpower: "Intensiv Power",
    kurz60: "Speed 60°",
    machinecare: "Maschinenpflege",
    mixedload: "Mischbeladung",
    nightwash: "Leise 50°",
    prerinse: "Vorspülen",
    quick45: "Schnell 45°",
    quick65: "Schnell 65°",
    quickd: "Quick D",
    super60: "Super 60°",
    "2dhotair": "2D-Heißluft",
    "3dhotair": "3D-Heißluft",
    airfry: "Air Fry",
    bottomheating: "Unterhitze",
    defrost: "Auftauen",
    grilllargearea: "Grill, große Fläche",
    grillsmallarea: "Grill, kleine Fläche",
    hotairgentle: "Heißluft sanft",
    hotairgrilling: "Umluftgrillen",
    keepwarm: "Warmhalten",
    letrest: "Ruhen lassen",
    pizzasetting: "Pizzastufe",
    preheating: "Vorheizen",
    preheatovenware: "Geschirr vorwärmen",
    slowcook: "Niedertemperaturgaren",
    topbottomheating: "Ober-/Unterhitze",
    topbottomheatingeco: "Ober-/Unterhitze Eco",
    drying: "Trocknen",
    easyclean: "EasyClean",
    pyrolysis: "Pyrolyse",
    "subsequentmode:continuecooking": "Weitergaren",
    "subsequentmode:keepwarm": "Warmhalten",
    "subsequentmode:leavetorest": "Ruhen lassen",
    "subsequentmode:startbaking": "Backen starten",
    belly: "Schweinebauch",
    bonelesslegoflambmedium: "Lammkeule ohne Knochen, medium",
    bonelessporkneckjoint: "Schweinenacken ohne Knochen",
    gooselegs: "Gänsekeulen",
    jointofporkwithcracklingegshoulder: "Schweinebraten mit Kruste",
    jointofveallean: "Kalbsbraten, mager",
    jointofvealmarbled: "Kalbsbraten, durchwachsen",
    legoflambonthebonewelldone: "Lammkeule mit Knochen, durchgegart",
    meatloafmadefromfreshmincedmeat: "Hackbraten",
    pavlova: "Pavlova",
    potroastedbeef: "Rinderschmorbraten",
    roastporkloin: "Schweinelendenbraten",
    sirloinmedium: "Roastbeef, medium",
    sirloinrare: "Roastbeef, englisch",
    slowroastjoint: "Schmorbraten, langsam gegart",
    stewwithmeat: "Eintopf mit Fleisch",
    stewwithvegetables: "Eintopf mit Gemüse",
    turkeybreast: "Putenbrust",
    unstuffedduck: "Ente, ungefüllt",
    unstuffedsmallturkey: "Babypute, ungefüllt",
    vealossobuco: "Kalbs-Ossobuco",
    bakesavouryfreshcookedingredients: "Herzhafter Auflauf",
    bonlessrolledshoulder: "Schweinerollbraten",
    rolledshoulderwithoutbone: "Schweinerollbraten",
    chickenparts: "Hähnchenteile",
    chips: "Pommes frites",
    freshlasagne: "Lasagne, frisch",
    fruitcrumble: "Obstcrumble",
    halvedchicken: "Hähnchen, halbiert",
    loinjoint: "Lendenbraten",
    muffins: "Muffins",
    partcookedbreadrollsorbaguette: "Aufbackbrötchen oder Baguette",
    pizzathickcrust1slicefrozen: "Pizza mit dickem Boden, tiefgekühlt",
    pizzathincrust1slice: "Pizza mit dünnem Boden",
    porkroast: "Schweinebraten",
    potatogratinrawingredients4cmdeep: "Kartoffelgratin",
    roastwholefish: "Fisch, ganz",
    scones: "Scones",
    topsideandtoprump: "Oberschale und Tafelspitz",
    turkeycrownbritishstyle: "Putenkrone",
    wholebakedpotatoes: "Backkartoffeln, ganz",
    beefroulade: "Rinderroulade",
    bonelesslegoflambwelldone: "Lammkeule ohne Knochen, durchgegart",
    bonelesslegofvenison: "Hirschkeule ohne Knochen",
    frozendeeppanpizza: "Pizza mit dickem Boden, tiefgekühlt",
    frozenlasagne: "Lasagne, tiefgekühlt",
    frozenthincrustpizza: "Pizza mit dünnem Boden, tiefgekühlt",
    goulash: "Gulasch",
    jointofporkwithcrackling: "Schweinebraten mit Kruste",
    pastabake: "Nudelauflauf",
    pommesfrites: "Pommes frites",
    porkneckjoint: "Schweinenacken",
    potatogratin: "Kartoffelgratin",
    unstuffedgoose: "Gans, ungefüllt",
    wholefish: "Fisch, ganz",
    wholerabbit: "Kaninchen, ganz",
    // Oven with microwave, dishes
    boiledpotatoes: "Salzkartoffeln",
    defrostfishfillet: "Fischfilet auftauen",
    lasagnefrozen: "Lasagne, tiefgekühlt",
    longgrainrice: "Langkornreis",
    pizzawiththinbaseonepizza: "Pizza mit dünnem Boden",
    roastjoint: "Braten",
    unstuffedchicken: "Hähnchen, ungefüllt",
    vegetablesfresh: "Gemüse, frisch",
    vegetablesfrozen: "Gemüse, tiefgekühlt",
    powerlevelmode: "Leistungsstufe",
    // Hood
    hood_venting: "Lüftung",
    hood_interval: "Intervall-Lüftung",
    hood_delayedshutoff: "Lüfternachlauf",
    hood_automatic: "Automatikbetrieb",
  },
  sk: {
    cotton: "Bavlna",
    darkwash: "Tmavá bielizeň",
    delicatessilk: "Jemná bielizeň/Hodváb",
    delicatessilkmp: "Jemná bielizeň/Hodváb MP",
    drumclean70: "Čistenie bubna 70 °C",
    easycare: "Jednoduchá údržba",
    goldencycle: "Golden Cycle",
    eco4060: "Eco 40-60",
    mix: "Mix",
    outdoor: "Outdoor",
    rinse: "Plákanie",
    sensitive: "Sensitive",
    shirtsblouses: "Košele/Blúzky",
    sportfitness: "Športové oblečenie",
    spindrain: "Odstreďovanie/Odčerpanie vody",
    steaming: "Para",
    super1530: "Super 15'/30'",
    wool: "Vlna",
    "dryer:bedlinens": "Posteľná bielizeň",
    "dryer:coldrefresh": "Studené osvieženie",
    "dryer:connecteddry": "Connected Dry",
    "dryer:delicates": "Jemná bielizeň",
    "dryer:depthcare": "Údržba: Intenzívna starostlivosť",
    "dryer:downfeathers": "Páperie",
    "dryer:cottoneco": "Eco bavlna",
    "dryer:ecocottoneu23": "Eco bavlna",
    "dryer:hygiene": "Hygiena",
    "dryer:inbasket": "Vlna v košíku",
    "dryer:inbasketplushtoys": "Plyšové hračky v košíku",
    "dryer:jeans": "Džínsy",
    "dryer:pillow": "Vankúše",
    "dryer:quickcare": "Údržba: Rýchla starostlivosť",
    "dryer:shirtblouses": "Košele/Blúzky",
    "dryer:silentdry": "Tiché sušenie",
    "dryer:sportswear": "Športové oblečenie",
    "dryer:super40": "Super 40'",
    "dryer:synthetic": "Syntetika",
    "dryer:timecold": "Časový program - studený",
    "dryer:timewarm": "Časový program - teplý",
    "dryer:towels": "Uteráky",
    "dryer:waterproof": "Impregnácia",
    "dryer:woolfinish": "Vlna - dokončenie",
    auto1: "Auto 35-45 °C",
    auto2: "Auto 45-65 °C",
    auto3: "Auto 65-75 °C",
    eco50: "Eco 50 °C",
    glas40: "Sklo 40 °C",
    intensiv70: "Intenzívny 70 °C",
    intensivpower: "Intensive Power",
    kurz60: "Krátky 60 °C",
    machinecare: "Čistenie umývačky",
    mixedload: "Zmiešaná náplň",
    nightwash: "Nočné umývanie",
    prerinse: "Predoplach",
    quick45: "Rýchly 45 °C",
    quick65: "Rýchly 65 °C",
    quickd: "Quick D",
    super60: "Super 60 °C",
    "2dhotair": "2D horúci vzduch",
    "3dhotair": "3D horúci vzduch",
    airfry: "Air Fry",
    bottomheating: "Spodný ohrev",
    defrost: "Rozmrazovanie",
    grilllargearea: "Veľkoplošný gril",
    grillsmallarea: "Maloplošný gril",
    hotairgentle: "Šetrný horúci vzduch",
    hotairgrilling: "Grilovanie s cirkuláciou vzduchu",
    keepwarm: "Udržiavanie teploty",
    letrest: "Nechať odpočívať",
    pizzasetting: "Stupeň pizza",
    preheating: "Predhrievanie",
    preheatovenware: "Predhrievanie riadu",
    slowcook: "Pomalé pečenie",
    topbottomheating: "Horný/dolný ohrev",
    topbottomheatingeco: "Horný/dolný ohrev Eco",
    drying: "Sušenie",
    easyclean: "EasyClean",
    pyrolysis: "Pyrolýza",
    "subsequentmode:continuecooking": "Pokračovať vo varení",
    "subsequentmode:keepwarm": "Udržiavať teplé",
    "subsequentmode:leavetorest": "Nechať odpočívať",
    "subsequentmode:startbaking": "Začať pečenie",
    belly: "Bravčový bôčik",
    bonelesslegoflambmedium: "Vykostené jahňacie stehno - stredne prepečené",
    bonelessporkneckjoint: "Bravčová krkovička bez kosti",
    gooselegs: "Husacie stehná",
    jointofporkwithcracklingegshoulder: "Bravčové plece s chrumkavou kožou",
    jointofveallean: "Chudé teľacie mäso na pečenie",
    jointofvealmarbled: "Prerastené teľacie mäso na pečenie",
    legoflambonthebonewelldone: "Jahňacie stehno s kosťou - dobre prepečené",
    meatloafmadefromfreshmincedmeat: "Sekaná z čerstvého mletého mäsa",
    pavlova: "Pavlova",
    potroastedbeef: "Dusené hovädzie mäso",
    roastporkloin: "Pečené bravčové karé",
    sirloinmedium: "Hovädzia sviečkovica - stredne prepečená",
    sirloinrare: "Hovädzia sviečkovica - krvavá",
    slowroastjoint: "Pomaly pečené mäso",
    stewwithmeat: "Mäsový guláš",
    stewwithvegetables: "Zeleninový guláš",
    turkeybreast: "Morčacie prsia",
    unstuffedduck: "Kačica bez plnky",
    unstuffedsmallturkey: "Malá morka bez plnky",
    vealossobuco: "Teľacie ossobuco",
    bakesavouryfreshcookedingredients: "Slaný zapekaný pokrm",
    bonlessrolledshoulder: "Rolované plece bez kosti",
    rolledshoulderwithoutbone: "Rolované plece bez kosti",
    chickenparts: "Porcie kurčaťa",
    chips: "Hranolčeky",
    freshlasagne: "Čerstvé lasagne",
    fruitcrumble: "Ovocný crumble",
    halvedchicken: "Polovice kurčaťa",
    loinjoint: "Karé na pečenie",
    muffins: "Muffiny",
    partcookedbreadrollsorbaguette: "Predpečené žemle alebo bagety",
    pizzathickcrust1slicefrozen: "Mrazená pizza s hrubým cestom",
    pizzathincrust1slice: "Pizza s tenkým cestom",
    porkroast: "Bravčová pečienka",
    potatogratinrawingredients4cmdeep: "Zapekané zemiaky",
    roastwholefish: "Celá pečená ryba",
    scones: "Scones",
    topsideandtoprump: "Hovädzie zadné mäso",
    turkeycrownbritishstyle: "Morčacie prsia s kosťou",
    wholebakedpotatoes: "Celé pečené zemiaky",
    beefroulade: "Hovädzia roláda",
    bonelesslegoflambwelldone: "Vykostené jahňacie stehno - dobre prepečené",
    bonelesslegofvenison: "Vykostené jelenie stehno",
    frozendeeppanpizza: "Mrazená pizza s hrubým cestom",
    frozenlasagne: "Mrazené lasagne",
    frozenthincrustpizza: "Mrazená pizza s tenkým cestom",
    goulash: "Guláš",
    jointofporkwithcrackling: "Bravčové pečené s chrumkavou kožou",
    pastabake: "Zapekané cestoviny",
    pommesfrites: "Hranolčeky",
    porkneckjoint: "Bravčová krkovička",
    potatogratin: "Zapekané zemiaky",
    unstuffedgoose: "Hus bez plnky",
    wholefish: "Celá ryba",
    wholerabbit: "Celý králik",
    // Oven with microwave, dishes
    boiledpotatoes: "Varené zemiaky",
    defrostfishfillet: "Rozmrazenie rybieho filé",
    lasagnefrozen: "Mrazené lasagne",
    longgrainrice: "Dlhozrnná ryža",
    pizzawiththinbaseonepizza: "Pizza s tenkým cestom",
    roastjoint: "Pečené mäso",
    unstuffedchicken: "Kura bez plnky",
    vegetablesfresh: "Čerstvá zelenina",
    vegetablesfrozen: "Mrazená zelenina",
    powerlevelmode: "Stupeň výkonu",
    // Hood
    hood_venting: "Vetranie",
    hood_interval: "Intervalové vetranie",
    hood_delayedshutoff: "Dobeh ventilátora",
    hood_automatic: "Automatický režim",
  },
  nl: {
    cotton: "Katoen",
    darkwash: "Jeans/donkere was",
    delicatessilk: "Fijne was/zijde",
    delicatessilkmp: "Minder microplastic",
    drumclean70: "Trommelreiniging 70°",
    easycare: "Easy-care",
    goldencycle: "Golden Cycle",
    eco4060: "Eco 40-60",
    mix: "Snel/mix",
    outdoor: "Outdoor",
    rinse: "Spoelen",
    sensitive: "Extra hygiëne",
    shirtsblouses: "Overhemden/blouses",
    sportfitness: "Sportkleding",
    spindrain: "Centrifugeren/afpompen",
    steaming: "Stoom",
    super1530: "Superkort 15'/30'",
    wool: "Wol",
    "dryer:bedlinens": "Beddengoed",
    "dryer:coldrefresh": "Koud opfrissen",
    "dryer:connecteddry": "Slim drogen",
    "dryer:delicates": "Fijne was",
    "dryer:depthcare": "Onderhoud: Intensieve verzorging",
    "dryer:downfeathers": "Dons",
    "dryer:cottoneco": "Katoen Eco",
    "dryer:ecocottoneu23": "Katoen Eco",
    "dryer:hygiene": "Hygiëne",
    "dryer:inbasket": "Drogen met droogkorf",
    "dryer:inbasketplushtoys": "Knuffels in de droogkorf",
    "dryer:jeans": "Jeans",
    "dryer:pillow": "Kussens",
    "dryer:quickcare": "Onderhoud: Snelle verzorging",
    "dryer:shirtblouses": "Overhemden/blouses",
    "dryer:silentdry": "Stil drogen",
    "dryer:sportswear": "Sportkleding",
    "dryer:super40": "Super 40 min",
    "dryer:synthetic": "Synthetische stoffen",
    "dryer:timecold": "Tijdprogramma koud",
    "dryer:timewarm": "Tijdprogramma warm",
    "dryer:towels": "Handdoeken",
    "dryer:waterproof": "Impregneren",
    "dryer:woolfinish": "Wol finish",
    auto1: "Auto 35-45 °C",
    auto2: "Auto 45-65 °C",
    auto3: "Auto 65-75 °C",
    eco50: "Eco 50 °C",
    glas40: "Glas 40 °C",
    intensiv70: "Intensief 70 °C",
    intensivpower: "Intensief Power",
    kurz60: "Kort 60 °C",
    machinecare: "Machineonderhoud",
    mixedload: "Gemengde belading",
    nightwash: "Nachtprogramma",
    prerinse: "Voorspoelen",
    quick45: "Snel 45 °C",
    quick65: "Snel 65 °C",
    quickd: "Snel D",
    super60: "Super 60 °C",
    "2dhotair": "2D-hetelucht",
    "3dhotair": "3D-hetelucht",
    airfry: "Air Fry",
    bottomheating: "Onderwarmte",
    defrost: "Ontdooien",
    grilllargearea: "Grill, groot oppervlak",
    grillsmallarea: "Grill, klein oppervlak",
    hotairgentle: "Hetelucht zacht",
    hotairgrilling: "Circulatiegrillen",
    keepwarm: "Warmhouden",
    letrest: "Laten rusten",
    pizzasetting: "Pizzastand",
    preheating: "Voorverwarmen",
    preheatovenware: "Servies voorverwarmen",
    slowcook: "Langzaam garen",
    topbottomheating: "Boven- en onderwarmte",
    topbottomheatingeco: "Boven- en onderwarmte Eco",
    drying: "Drogen",
    easyclean: "EasyClean",
    pyrolysis: "Pyrolyse",
    "subsequentmode:continuecooking": "Verder garen",
    "subsequentmode:keepwarm": "Warmhouden",
    "subsequentmode:leavetorest": "Laten rusten",
    "subsequentmode:startbaking": "Bakken starten",
    belly: "Buikspek",
    bonelesslegoflambmedium: "Lamsbout zonder bot, medium",
    bonelessporkneckjoint: "Varkensnek zonder bot",
    gooselegs: "Ganzenbouten",
    jointofporkwithcracklingegshoulder: "Varkensschouder met krokante korst",
    jointofveallean: "Mager kalfsbraadstuk",
    jointofvealmarbled: "Gemarmerd kalfsbraadstuk",
    legoflambonthebonewelldone: "Lamsbout met bot, doorbakken",
    meatloafmadefromfreshmincedmeat: "Gehaktbrood",
    pavlova: "Pavlova",
    potroastedbeef: "Runderstoofbraadstuk",
    roastporkloin: "Gebraden varkenslende",
    sirloinmedium: "Entrecote, medium",
    sirloinrare: "Entrecote, rood",
    slowroastjoint: "Langzaam gegaard braadstuk",
    stewwithmeat: "Vleesstoofpot",
    stewwithvegetables: "Groentestoofpot",
    turkeybreast: "Kalkoenfilet",
    unstuffedduck: "Eend zonder vulling",
    unstuffedsmallturkey: "Kleine kalkoen zonder vulling",
    vealossobuco: "Ossobuco van kalfsvlees",
    bakesavouryfreshcookedingredients: "Hartige ovenschotel",
    bonlessrolledshoulder: "Opgerolde schouder zonder bot",
    rolledshoulderwithoutbone: "Opgerolde schouder zonder bot",
    chickenparts: "Kipdelen",
    chips: "Friet",
    freshlasagne: "Verse lasagne",
    fruitcrumble: "Fruitcrumble",
    halvedchicken: "Gehalveerde kip",
    loinjoint: "Lendebraadstuk",
    muffins: "Muffins",
    partcookedbreadrollsorbaguette: "Afbakbroodjes of stokbrood",
    pizzathickcrust1slicefrozen: "Diepvriespizza met dikke bodem",
    pizzathincrust1slice: "Pizza met dunne bodem",
    porkroast: "Varkensbraadstuk",
    potatogratinrawingredients4cmdeep: "Aardappelgratin",
    roastwholefish: "Hele gebraden vis",
    scones: "Scones",
    topsideandtoprump: "Runderbraadstuk van de bovenbil",
    turkeycrownbritishstyle: "Kalkoenborststuk met bot",
    wholebakedpotatoes: "Hele gepofte aardappelen",
    beefroulade: "Runderrollade",
    bonelesslegoflambwelldone: "Lamsbout zonder bot, doorbakken",
    bonelesslegofvenison: "Hertenbout zonder bot",
    frozendeeppanpizza: "Diepvriespizza met dikke bodem",
    frozenlasagne: "Diepvrieslasagne",
    frozenthincrustpizza: "Diepvriespizza met dunne bodem",
    goulash: "Goulash",
    jointofporkwithcrackling: "Varkensgebraad met krokante korst",
    pastabake: "Pastaschotel uit de oven",
    pommesfrites: "Friet",
    porkneckjoint: "Varkensnek",
    potatogratin: "Aardappelgratin",
    unstuffedgoose: "Gans zonder vulling",
    wholefish: "Hele vis",
    wholerabbit: "Heel konijn",
    // Oven with microwave, dishes
    boiledpotatoes: "Gekookte aardappelen",
    defrostfishfillet: "Visfilet ontdooien",
    lasagnefrozen: "Diepvrieslasagne",
    longgrainrice: "Langkorrelige rijst",
    pizzawiththinbaseonepizza: "Pizza met dunne bodem",
    roastjoint: "Gebraden vlees",
    unstuffedchicken: "Kip zonder vulling",
    vegetablesfresh: "Verse groenten",
    vegetablesfrozen: "Diepvriesgroenten",
    powerlevelmode: "Vermogensstand",
    // Hood
    hood_venting: "Ventilatie",
    hood_interval: "Intervalventilatie",
    hood_delayedshutoff: "Nalooptijd",
    hood_automatic: "Automatisch",
  },
  fr: {
    cotton: "Coton",
    darkwash: "Couleurs sombres",
    delicatessilk: "Délicat / Soie",
    delicatessilkmp: "Délicat / Soie MP",
    drumclean70: "Nettoyage tambour 70°",
    easycare: "Synthétiques",
    goldencycle: "Cycle d'or",
    eco4060: "Eco 40-60",
    mix: "Mix rapide",
    outdoor: "Outdoor / Imperméabiliser",
    rinse: "Rinçage",
    sensitive: "Peaux sensibles / AllergiePlus",
    shirtsblouses: "Chemises / Chemisiers",
    sportfitness: "Sport / Fitness",
    spindrain: "Essorage / Vidange",
    steaming: "Vapeur",
    super1530: "Express 15/30 min",
    wool: "Laine",
    "dryer:bedlinens": "Draps / Linge de lit",
    "dryer:coldrefresh": "Rafraîchir à froid",
    "dryer:connecteddry": "Connected Dry",
    "dryer:delicates": "Délicat",
    "dryer:depthcare": "Entretien : Soin en profondeur",
    "dryer:downfeathers": "Duvet",
    "dryer:cottoneco": "Coton Eco",
    "dryer:ecocottoneu23": "Coton Eco",
    "dryer:hygiene": "Hygiène",
    "dryer:inbasket": "Panier à laine",
    "dryer:inbasketplushtoys": "Peluches en panier",
    "dryer:jeans": "Jeans",
    "dryer:pillow": "Oreillers",
    "dryer:quickcare": "Entretien : Soin rapide",
    "dryer:shirtblouses": "Chemises / Chemisiers",
    "dryer:silentdry": "Séchage silencieux",
    "dryer:sportswear": "Vêtements de sport",
    "dryer:super40": "Express 40 min",
    "dryer:synthetic": "Synthétiques",
    "dryer:timecold": "Minuterie froid",
    "dryer:timewarm": "Minuterie chaud",
    "dryer:towels": "Serviettes",
    "dryer:waterproof": "Imperméabiliser",
    "dryer:woolfinish": "Finition laine",
    auto1: "Auto 35-45°",
    auto2: "Auto 45-65°",
    auto3: "Auto 65-75°",
    eco50: "Eco 50°",
    glas40: "Verres 40°",
    intensiv70: "Intensif 70°",
    intensivpower: "Intensif Power",
    kurz60: "Court 60°",
    machinecare: "Entretien de la machine",
    mixedload: "Charge mixte",
    nightwash: "Silence 50°",
    prerinse: "Prélavage",
    quick45: "Rapide 45°",
    quick65: "Rapide 65°",
    quickd: "Rapide D",
    super60: "Super 60°",
    "2dhotair": "Chaleur tournante 2D",
    "3dhotair": "Chaleur tournante 3D",
    airfry: "Air Fry",
    bottomheating: "Chaleur de sole",
    defrost: "Décongélation",
    grilllargearea: "Gril grande surface",
    grillsmallarea: "Gril petite surface",
    hotairgentle: "Chaleur tournante douce",
    hotairgrilling: "Gril air pulsé",
    keepwarm: "Maintien au chaud",
    letrest: "Laisser reposer",
    pizzasetting: "Position pizza",
    preheating: "Préchauffage",
    preheatovenware: "Préchauffage de la vaisselle",
    slowcook: "Cuisson basse température",
    topbottomheating: "Convection naturelle",
    topbottomheatingeco: "Convection naturelle Eco",
    drying: "Séchage",
    easyclean: "EasyClean",
    pyrolysis: "Pyrolyse",
    "subsequentmode:continuecooking": "Poursuivre la cuisson",
    "subsequentmode:keepwarm": "Maintenir au chaud",
    "subsequentmode:leavetorest": "Laisser reposer",
    "subsequentmode:startbaking": "Démarrer la cuisson",
    belly: "Poitrine de porc",
    bonelesslegoflambmedium: "Gigot d'agneau désossé, à point",
    bonelessporkneckjoint: "Échine de porc désossée",
    gooselegs: "Cuisses d'oie",
    jointofporkwithcracklingegshoulder: "Épaule de porc avec couenne",
    jointofveallean: "Rôti de veau maigre",
    jointofvealmarbled: "Rôti de veau persillé",
    legoflambonthebonewelldone: "Gigot d'agneau avec os, bien cuit",
    meatloafmadefromfreshmincedmeat: "Pain de viande",
    pavlova: "Pavlova",
    potroastedbeef: "Bœuf braisé",
    roastporkloin: "Rôti de longe de porc",
    sirloinmedium: "Faux-filet, à point",
    sirloinrare: "Faux-filet, saignant",
    slowroastjoint: "Rôti cuisson lente",
    stewwithmeat: "Ragoût de viande",
    stewwithvegetables: "Ragoût de légumes",
    turkeybreast: "Blanc de dinde",
    unstuffedduck: "Canard entier non farci",
    unstuffedsmallturkey: "Petite dinde non farcie",
    vealossobuco: "Osso buco de veau",
    bakesavouryfreshcookedingredients: "Gratin salé",
    bonlessrolledshoulder: "Épaule roulée désossée",
    rolledshoulderwithoutbone: "Épaule roulée sans os",
    chickenparts: "Morceaux de poulet",
    chips: "Frites",
    freshlasagne: "Lasagnes fraîches",
    fruitcrumble: "Crumble aux fruits",
    halvedchicken: "Demi-poulet",
    loinjoint: "Rôti dans le filet",
    muffins: "Muffins",
    partcookedbreadrollsorbaguette: "Petits pains ou baguette précuits",
    pizzathickcrust1slicefrozen: "Pizza pâte épaisse surgelée",
    pizzathincrust1slice: "Pizza pâte fine",
    porkroast: "Rôti de porc",
    potatogratinrawingredients4cmdeep: "Gratin dauphinois",
    roastwholefish: "Poisson entier rôti",
    scones: "Scones",
    topsideandtoprump: "Tende de tranche et rumsteck",
    turkeycrownbritishstyle: "Blanc de dinde entier",
    wholebakedpotatoes: "Pommes de terre entières au four",
    beefroulade: "Paupiettes de bœuf",
    bonelesslegoflambwelldone: "Gigot d'agneau désossé, bien cuit",
    bonelesslegofvenison: "Cuissot de cerf désossé",
    frozendeeppanpizza: "Pizza pâte épaisse surgelée",
    frozenlasagne: "Lasagnes surgelées",
    frozenthincrustpizza: "Pizza pâte fine surgelée",
    goulash: "Goulasch",
    jointofporkwithcrackling: "Rôti de porc avec couenne",
    pastabake: "Gratin de pâtes",
    pommesfrites: "Frites",
    porkneckjoint: "Échine de porc",
    potatogratin: "Gratin dauphinois",
    unstuffedgoose: "Oie entière non farcie",
    wholefish: "Poisson entier",
    wholerabbit: "Lapin entier",
    // Oven with microwave, dishes
    boiledpotatoes: "Pommes de terre à l'eau",
    defrostfishfillet: "Décongélation filets de poisson",
    lasagnefrozen: "Lasagnes surgelées",
    longgrainrice: "Riz long grain",
    pizzawiththinbaseonepizza: "Pizza pâte fine",
    roastjoint: "Rôti",
    unstuffedchicken: "Poulet entier non farci",
    vegetablesfresh: "Légumes frais",
    vegetablesfrozen: "Légumes surgelés",
    powerlevelmode: "Niveau de puissance",
    // Hood
    hood_venting: "Évacuation",
    hood_interval: "Intermittent",
    hood_delayedshutoff: "Arrêt différé",
    hood_automatic: "Automatique",
    // Coffee machine: the names of Coffee World stay the same in every language
    "beverage:caffegrande": "Caffè Grande",
    "beverage:caffelatte": "Caffè Latte",
    "beverage:cappuccino": "Cappuccino",
    "beverage:coffee": "Café",
    "beverage:espresso": "Expresso",
    "beverage:espressodoppio": "Expresso Doppio",
    "beverage:espressomacchiato": "Expresso Macchiato",
    "beverage:hotwater": "Eau chaude",
    "beverage:lattemacchiato": "Latte Macchiato",
    "beverage:milkfroth": "Mousse de lait",
    "beverage:ristretto": "Ristretto",
    "beverage:warmmilk": "Lait chaud",
    "beverage:xlcoffee": "Café XL",
    "coffeeworld:americano": "Americano",
    "coffeeworld:blackeye": "Black Eye",
    "coffeeworld:cafeaulait": "Café au lait",
    "coffeeworld:cafeconleche": "Café con Leche",
    "coffeeworld:cafecortado": "Café Cortado",
    "coffeeworld:coldbrew": "Cold Brew",
    "coffeeworld:coldbrewmacchiato": "Cold Brew Macchiato",
    "coffeeworld:cortado": "Cortado",
    "coffeeworld:deadeye": "Dead Eye",
    "coffeeworld:doppio": "Doppio",
    "coffeeworld:flatwhite": "Flat White",
    "coffeeworld:galao": "Galão",
    "coffeeworld:garoto": "Garoto",
    "coffeeworld:grosserbrauner": "Großer Brauner",
    "coffeeworld:kaapi": "Kaapi",
    "coffeeworld:kleinerbrauner": "Kleiner Brauner",
    "coffeeworld:koffieverkeerd": "Koffie Verkeerd",
    "coffeeworld:redeye": "Red Eye",
    "coffeeworld:slowbrew": "Slow Brew",
    "coffeeworld:verlaengerter": "Verlängerter",
    "coffeeworld:verlaengerterbraun": "Verlängerter Braun",
    "coffeeworld:wienermelange": "Wiener Melange",
    "cleaningmodes:calcnclean": "Calc'n'Clean",
    "cleaningmodes:clean": "Nettoyage",
    "cleaningmodes:cleanbrewingunitmanually": "Nettoyer l'unité de percolation",
    "cleaningmodes:cleanbrewingunitmanuallydetailed": "Nettoyer l'unité de percolation, étape par étape",
    "cleaningmodes:cleanoutletmanually": "Nettoyer la buse",
    "cleaningmodes:descale": "Détartrage",
    "cleaningmodes:frostprotection": "Protection antigel",
    "cleaningmodes:removewaterfilter": "Retirer le filtre à eau",
    "cleaningmodes:replacewaterfilter": "Remplacer le filtre à eau",
    "cleaningmodes:rinsemilksystem": "Rincer le système à lait",
  },
  cs: {
    cotton: "Bavlna",
    darkwash: "Tmavé prádlo",
    delicatessilk: "Jemné prádlo/Hedvábí",
    delicatessilkmp: "Jemné prádlo/Hedvábí MP",
    drumclean70: "Čištění bubnu 70 °C",
    easycare: "Snadno udržovatelné",
    goldencycle: "Golden Cycle",
    eco4060: "Eco 40-60",
    mix: "Mix",
    outdoor: "Outdoor",
    rinse: "Máchání",
    sensitive: "Sensitive",
    shirtsblouses: "Košile/Halenky",
    sportfitness: "Sportovní oblečení",
    spindrain: "Odstřeďování/Odčerpání vody",
    steaming: "Pára",
    super1530: "Super 15'/30'",
    wool: "Vlna",
    "dryer:bedlinens": "Ložní prádlo",
    "dryer:coldrefresh": "Studené osvěžení",
    "dryer:connecteddry": "Connected Dry",
    "dryer:delicates": "Jemné prádlo",
    "dryer:depthcare": "Údržba: Intenzivní péče",
    "dryer:downfeathers": "Peří",
    "dryer:cottoneco": "Eco bavlna",
    "dryer:ecocottoneu23": "Eco bavlna",
    "dryer:hygiene": "Hygiena",
    "dryer:inbasket": "Vlna v koši",
    "dryer:inbasketplushtoys": "Plyšové hračky v koši",
    "dryer:jeans": "Džíny",
    "dryer:pillow": "Polštáře",
    "dryer:quickcare": "Údržba: Rychlá péče",
    "dryer:shirtblouses": "Košile/Halenky",
    "dryer:silentdry": "Tiché sušení",
    "dryer:sportswear": "Sportovní oblečení",
    "dryer:super40": "Super 40'",
    "dryer:synthetic": "Syntetika",
    "dryer:timecold": "Časový program - studený",
    "dryer:timewarm": "Časový program - teplý",
    "dryer:towels": "Ručníky",
    "dryer:waterproof": "Impregnace",
    "dryer:woolfinish": "Vlna - dokončení",
    auto1: "Auto 35-45 °C",
    auto2: "Auto 45-65 °C",
    auto3: "Auto 65-75 °C",
    eco50: "Eco 50 °C",
    glas40: "Sklo 40 °C",
    intensiv70: "Intenzivní 70 °C",
    intensivpower: "Intensive Power",
    kurz60: "Krátký 60 °C",
    machinecare: "Péče o myčku",
    mixedload: "Smíšená náplň",
    nightwash: "Noční mytí",
    prerinse: "Předmytí",
    quick45: "Rychlý 45 °C",
    quick65: "Rychlý 65 °C",
    quickd: "Quick D",
    super60: "Super 60 °C",
    "2dhotair": "2D horký vzduch",
    "3dhotair": "3D horký vzduch",
    airfry: "Air Fry",
    bottomheating: "Spodní ohřev",
    defrost: "Rozmrazování",
    grilllargearea: "Velkoplošný gril",
    grillsmallarea: "Maloplošný gril",
    hotairgentle: "Šetrný horký vzduch",
    hotairgrilling: "Gril s cirkulací vzduchu",
    keepwarm: "Udržování teploty",
    letrest: "Nechat odpočinout",
    pizzasetting: "Stupeň pro pizzu",
    preheating: "Předehřívání",
    preheatovenware: "Předehřívání nádobí",
    slowcook: "Pomalé pečení",
    topbottomheating: "Horní/spodní ohřev",
    topbottomheatingeco: "Horní/spodní ohřev Eco",
    drying: "Sušení",
    easyclean: "EasyClean",
    pyrolysis: "Pyrolýza",
    "subsequentmode:continuecooking": "Pokračovat ve vaření",
    "subsequentmode:keepwarm": "Udržovat teplé",
    "subsequentmode:leavetorest": "Nechat odpočinout",
    "subsequentmode:startbaking": "Začít péct",
    belly: "Vepřový bůček",
    bonelesslegoflambmedium: "Jehněčí kýta bez kosti, středně propečená",
    bonelessporkneckjoint: "Vepřová krkovice bez kosti",
    gooselegs: "Husí stehna",
    jointofporkwithcracklingegshoulder: "Vepřová plec s křupavou kůží",
    jointofveallean: "Libová telecí pečeně",
    jointofvealmarbled: "Prorostlá telecí pečeně",
    legoflambonthebonewelldone: "Jehněčí kýta s kostí, dobře propečená",
    meatloafmadefromfreshmincedmeat: "Sekaná z čerstvého mletého masa",
    pavlova: "Pavlova",
    potroastedbeef: "Dušené hovězí maso",
    roastporkloin: "Vepřová pečeně",
    sirloinmedium: "Hovězí roštěná, středně propečená",
    sirloinrare: "Hovězí roštěná, krvavá",
    slowroastjoint: "Pomalu pečené maso",
    stewwithmeat: "Dušené maso se zeleninou",
    stewwithvegetables: "Dušená zelenina",
    turkeybreast: "Krůtí prsa",
    unstuffedduck: "Kachna bez nádivky",
    unstuffedsmallturkey: "Malá krůta bez nádivky",
    vealossobuco: "Telecí ossobuco",
    bakesavouryfreshcookedingredients: "Slaný nákyp",
    bonlessrolledshoulder: "Rolovaná plec bez kosti",
    rolledshoulderwithoutbone: "Rolovaná plec bez kosti",
    chickenparts: "Kuřecí díly",
    chips: "Hranolky",
    freshlasagne: "Čerstvé lasagne",
    fruitcrumble: "Ovocný crumble",
    halvedchicken: "Půlené kuře",
    loinjoint: "Pečeně z hřbetu",
    muffins: "Muffiny",
    partcookedbreadrollsorbaguette: "Předpečené pečivo nebo bageta",
    pizzathickcrust1slicefrozen: "Mražená pizza se silným těstem",
    pizzathincrust1slice: "Pizza s tenkým těstem",
    porkroast: "Pečené vepřové maso",
    potatogratinrawingredients4cmdeep: "Gratinované brambory",
    roastwholefish: "Celá pečená ryba",
    scones: "Scones",
    topsideandtoprump: "Hovězí zadní",
    turkeycrownbritishstyle: "Krůtí prsa s kostí",
    wholebakedpotatoes: "Celé pečené brambory",
    beefroulade: "Hovězí roláda",
    bonelesslegoflambwelldone: "Jehněčí kýta bez kosti, dobře propečená",
    bonelesslegofvenison: "Jelení kýta bez kosti",
    frozendeeppanpizza: "Mražená pizza se silným těstem",
    frozenlasagne: "Mražené lasagne",
    frozenthincrustpizza: "Mražená pizza s tenkým těstem",
    goulash: "Guláš",
    jointofporkwithcrackling: "Vepřová pečeně s křupavou kůží",
    pastabake: "Zapečené těstoviny",
    pommesfrites: "Hranolky",
    porkneckjoint: "Vepřová krkovice",
    potatogratin: "Gratinované brambory",
    unstuffedgoose: "Husa bez nádivky",
    wholefish: "Celá ryba",
    wholerabbit: "Celý králík",
    // Oven with microwave, dishes
    boiledpotatoes: "Vařené brambory",
    defrostfishfillet: "Rozmrazení rybího filé",
    lasagnefrozen: "Mražené lasagne",
    longgrainrice: "Dlouhozrnná rýže",
    pizzawiththinbaseonepizza: "Pizza s tenkým těstem",
    roastjoint: "Pečeně",
    unstuffedchicken: "Kuře bez nádivky",
    vegetablesfresh: "Čerstvá zelenina",
    vegetablesfrozen: "Mražená zelenina",
    powerlevelmode: "Stupeň výkonu",
    // Hood
    hood_venting: "Odvětrávání",
    hood_interval: "Intervalové větrání",
    hood_delayedshutoff: "Doběh ventilátoru",
    hood_automatic: "Automatický režim",
    // Coffee machine: the names of Coffee World stay the same in every language
    "beverage:caffegrande": "Caffè Grande",
    "beverage:caffelatte": "Caffè Latte",
    "beverage:cappuccino": "Cappuccino",
    "beverage:coffee": "Káva",
    "beverage:espresso": "Espresso",
    "beverage:espressodoppio": "Espresso Doppio",
    "beverage:espressomacchiato": "Espresso Macchiato",
    "beverage:hotwater": "Horká voda",
    "beverage:lattemacchiato": "Latte Macchiato",
    "beverage:milkfroth": "Mléčná pěna",
    "beverage:ristretto": "Ristretto",
    "beverage:warmmilk": "Teplé mléko",
    "beverage:xlcoffee": "Káva XL",
    "coffeeworld:americano": "Americano",
    "coffeeworld:blackeye": "Black Eye",
    "coffeeworld:cafeaulait": "Café au Lait",
    "coffeeworld:cafeconleche": "Café con Leche",
    "coffeeworld:cafecortado": "Café Cortado",
    "coffeeworld:coldbrew": "Cold Brew",
    "coffeeworld:coldbrewmacchiato": "Cold Brew Macchiato",
    "coffeeworld:cortado": "Cortado",
    "coffeeworld:deadeye": "Dead Eye",
    "coffeeworld:doppio": "Doppio",
    "coffeeworld:flatwhite": "Flat White",
    "coffeeworld:galao": "Galão",
    "coffeeworld:garoto": "Garoto",
    "coffeeworld:grosserbrauner": "Großer Brauner",
    "coffeeworld:kaapi": "Kaapi",
    "coffeeworld:kleinerbrauner": "Kleiner Brauner",
    "coffeeworld:koffieverkeerd": "Koffie Verkeerd",
    "coffeeworld:redeye": "Red Eye",
    "coffeeworld:slowbrew": "Slow Brew",
    "coffeeworld:verlaengerter": "Verlängerter",
    "coffeeworld:verlaengerterbraun": "Verlängerter Braun",
    "coffeeworld:wienermelange": "Wiener Melange",
    "cleaningmodes:calcnclean": "Calc'n'Clean",
    "cleaningmodes:clean": "Čištění",
    "cleaningmodes:cleanbrewingunitmanually": "Vyčistit spařovací jednotku",
    "cleaningmodes:cleanbrewingunitmanuallydetailed": "Vyčistit spařovací jednotku krok za krokem",
    "cleaningmodes:cleanoutletmanually": "Vyčistit výpusť",
    "cleaningmodes:descale": "Odvápnění",
    "cleaningmodes:frostprotection": "Ochrana proti zamrznutí",
    "cleaningmodes:removewaterfilter": "Vyjmout vodní filtr",
    "cleaningmodes:replacewaterfilter": "Vyměnit vodní filtr",
    "cleaningmodes:rinsemilksystem": "Propláchnout mléčný systém",
  },
  sr: {
    cotton: "Памук",
    darkwash: "Таман веш",
    delicatessilk: "Осетљиво/свила",
    delicatessilkmp: "Осетљиво/свила MP",
    drumclean70: "Чишћење бубња 70°",
    easycare: "Синтетика",
    goldencycle: "Golden Cycle",
    eco4060: "Еко 40-60",
    mix: "Мешани веш",
    outdoor: "Одећа за активности на отвореном",
    rinse: "Испирање",
    sensitive: "За осетљиву кожу",
    shirtsblouses: "Кошуље/блузе",
    sportfitness: "Спортска гардероба",
    spindrain: "Центрифугирање/испумпавање",
    steaming: "Пара",
    super1530: "Екстра кратко 15/30 мин",
    wool: "Вуна",
    "dryer:bedlinens": "Постељина",
    "dryer:coldrefresh": "Освежавање без загревања",
    "dryer:connecteddry": "Connected Dry",
    "dryer:delicates": "Осетљиво",
    "dryer:depthcare": "Одржавање: Дубинска нега",
    "dryer:downfeathers": "Перјана гардероба",
    "dryer:cottoneco": "Памук Еко",
    "dryer:ecocottoneu23": "Памук Еко (ЕУ 2023)",
    "dryer:hygiene": "Хигијена",
    "dryer:inbasket": "Вуна у корпи",
    "dryer:inbasketplushtoys": "Плишане играчке у корпи",
    "dryer:jeans": "Џинс",
    "dryer:pillow": "Јастуци",
    "dryer:quickcare": "Одржавање: Брза нега",
    "dryer:shirtblouses": "Кошуље/блузе",
    "dryer:silentdry": "Тихо сушење",
    "dryer:sportswear": "Спортска гардероба",
    "dryer:super40": "Брзо 40 мин",
    "dryer:synthetic": "Синтетика",
    "dryer:timecold": "Временски програм - хладно сушење",
    "dryer:timewarm": "Временски програм - топло сушење",
    "dryer:towels": "Пешкири",
    "dryer:waterproof": "Импрегнација",
    "dryer:woolfinish": "Вуна финиш",
    auto1: "Ауто 35-45°",
    auto2: "Ауто 45-65°",
    auto3: "Ауто 65-75°",
    eco50: "Еко 50°",
    glas40: "Стакло 40°",
    intensiv70: "Интензивно 70°",
    intensivpower: "Појачано интензивно прање",
    kurz60: "Брзо 60°",
    machinecare: "Нега машине",
    mixedload: "Мешано пуњење",
    nightwash: "Ноћно прање",
    prerinse: "Претпрање",
    quick45: "Брзо 45°",
    quick65: "Брзо 65°",
    quickd: "Брзи програм Д",
    super60: "Супер 60°",
    "2dhotair": "2D врућ ваздух",
    "3dhotair": "3D врућ ваздух",
    airfry: "Пржење врућим ваздухом",
    bottomheating: "Доње загревање",
    defrost: "Одмрзавање",
    grilllargearea: "Грил, велика површина",
    grillsmallarea: "Грил, мала површина",
    hotairgentle: "Благи врућ ваздух",
    hotairgrilling: "Грил са врућим ваздухом",
    keepwarm: "Одржавање топлоте",
    letrest: "Оставити да одстоји",
    pizzasetting: "Подешавање за пицу",
    preheating: "Претходно загревање",
    preheatovenware: "Загревање посуђа",
    slowcook: "Споро печење",
    topbottomheating: "Горње/доње загревање",
    topbottomheatingeco: "Горње/доње загревање Еко",
    drying: "Сушење",
    easyclean: "EasyClean",
    pyrolysis: "Пиролиза",
    "subsequentmode:continuecooking": "Наставак кувања",
    "subsequentmode:keepwarm": "Одржавање топлоте",
    "subsequentmode:leavetorest": "Оставити јело да одстоји",
    "subsequentmode:startbaking": "Почетак печења",
    belly: "Свињска трбушина",
    bonelesslegoflambmedium: "Јагњећи бут без кости (средње печен)",
    bonelessporkneckjoint: "Свињски врат без кости",
    gooselegs: "Гушчји батаци",
    jointofporkwithcracklingegshoulder: "Свињска плећка са хрскавом корицом",
    jointofveallean: "Посно телеће печење",
    jointofvealmarbled: "Прошарано телеће печење",
    legoflambonthebonewelldone: "Јагњећи бут са костима (добро печен)",
    meatloafmadefromfreshmincedmeat: "Ролат од млевеног меса",
    pavlova: "Павлова торта",
    potroastedbeef: "Говедина динстана у лонцу",
    roastporkloin: "Свињски каре",
    sirloinmedium: "Рамстек (средње печен)",
    sirloinrare: "Рамстек (слабо печен)",
    slowroastjoint: "Печење на ниској температури",
    stewwithmeat: "Месни гулаш",
    stewwithvegetables: "Вариво од поврћа",
    turkeybreast: "Ћуреће груди",
    unstuffedduck: "Непуњена патка",
    unstuffedsmallturkey: "Непуњена мала ћурка",
    vealossobuco: "Телећа коленица (особуко)",
    bakesavouryfreshcookedingredients: "Слано запечено јело",
    bonlessrolledshoulder: "Ролована плећка без кости",
    rolledshoulderwithoutbone: "Ролована плећка без кости",
    chickenparts: "Комади пилетине",
    chips: "Помфрит",
    freshlasagne: "Свеже лазање",
    fruitcrumble: "Воћни колач са мрвичастим посипом",
    halvedchicken: "Половина пилета",
    loinjoint: "Комад кареа",
    muffins: "Мафини",
    partcookedbreadrollsorbaguette: "Делимично печене земичке или багет",
    pizzathickcrust1slicefrozen: "Пица са дебелим тестом (замрзнута)",
    pizzathincrust1slice: "Пица са танким тестом",
    porkroast: "Свињско печење",
    potatogratinrawingredients4cmdeep: "Гратинирани кромпир",
    roastwholefish: "Цела печена риба",
    scones: "Сконси",
    topsideandtoprump: "Говеђи бут",
    turkeycrownbritishstyle: "Ћуреће груди на британски начин",
    wholebakedpotatoes: "Кромпир печен у комаду",
    beefroulade: "Јунећа ролада",
    bonelesslegoflambwelldone: "Јагњећи бут без кости (добро печен)",
    bonelesslegofvenison: "Јелећи бут без кости",
    frozendeeppanpizza: "Пица са дебелим тестом (замрзнута)",
    frozenlasagne: "Лазање (замрзнуте)",
    frozenthincrustpizza: "Пица са танким тестом (замрзнута)",
    goulash: "Гулаш",
    jointofporkwithcrackling: "Свињско печење са хрскавом корицом",
    pastabake: "Запечена тестенина",
    pommesfrites: "Помфрит",
    porkneckjoint: "Свињски врат",
    potatogratin: "Гратинирани кромпир",
    unstuffedgoose: "Непуњена гуска",
    wholefish: "Цела риба",
    wholerabbit: "Цео зец",
    boiledpotatoes: "Кувани кромпир",
    defrostfishfillet: "Одмрзавање рибљег филеа",
    lasagnefrozen: "Лазање (замрзнуте)",
    longgrainrice: "Пиринач дугог зрна",
    pizzawiththinbaseonepizza: "Пица са танким тестом",
    roastjoint: "Печење",
    unstuffedchicken: "Непуњено пиле",
    vegetablesfresh: "Свеже поврће",
    vegetablesfrozen: "Замрзнуто поврће",
    powerlevelmode: "Степен снаге",
    hood_venting: "Проветравање",
    hood_interval: "Интервална вентилација",
    hood_delayedshutoff: "Накнадни рад вентилатора",
    hood_automatic: "Аутоматски режим",
    "beverage:caffegrande": "Велика кафа",
    "beverage:caffelatte": "Кафе лате",
    "beverage:cappuccino": "Капучино",
    "beverage:coffee": "Кафа",
    "beverage:espresso": "Еспресо",
    "beverage:espressodoppio": "Дупли еспресо",
    "beverage:espressomacchiato": "Еспресо макијато",
    "beverage:hotwater": "Врућа вода",
    "beverage:lattemacchiato": "Лате макијато",
    "beverage:milkfroth": "Млечна пена",
    "beverage:ristretto": "Ристрето",
    "beverage:warmmilk": "Топло млеко",
    "beverage:xlcoffee": "Кафа XL",
    "coffeeworld:americano": "Американо",
    "coffeeworld:blackeye": "Black Eye",
    "coffeeworld:cafeaulait": "Café au Lait",
    "coffeeworld:cafeconleche": "Café con Leche",
    "coffeeworld:cafecortado": "Café Cortado",
    "coffeeworld:coldbrew": "Cold Brew",
    "coffeeworld:coldbrewmacchiato": "Cold Brew Macchiato",
    "coffeeworld:cortado": "Cortado",
    "coffeeworld:deadeye": "Dead Eye",
    "coffeeworld:doppio": "Doppio",
    "coffeeworld:flatwhite": "Flat White",
    "coffeeworld:galao": "Galão",
    "coffeeworld:garoto": "Garoto",
    "coffeeworld:grosserbrauner": "Großer Brauner",
    "coffeeworld:kaapi": "Kaapi",
    "coffeeworld:kleinerbrauner": "Kleiner Brauner",
    "coffeeworld:koffieverkeerd": "Koffie Verkeerd",
    "coffeeworld:redeye": "Red Eye",
    "coffeeworld:slowbrew": "Споро припремана кафа",
    "coffeeworld:verlaengerter": "Продужена кафа",
    "coffeeworld:verlaengerterbraun": "Продужена кафа са млеком",
    "coffeeworld:wienermelange": "Бечки меланж",
    "cleaningmodes:calcnclean": "Calc'n'Clean",
    "cleaningmodes:clean": "Чишћење",
    "cleaningmodes:cleanbrewingunitmanually": "Чишћење јединице за кување",
    "cleaningmodes:cleanbrewingunitmanuallydetailed": "Чишћење јединице за кување (корак по корак)",
    "cleaningmodes:cleanoutletmanually": "Чишћење излазног система за напитке",
    "cleaningmodes:descale": "Уклањање каменца",
    "cleaningmodes:frostprotection": "Заштита од смрзавања",
    "cleaningmodes:removewaterfilter": "Уклањање филтера за воду",
    "cleaningmodes:replacewaterfilter": "Замена филтера за воду",
    "cleaningmodes:rinsemilksystem": "Испирање система за млеко",
  },
  "sr-Latn": {
    cotton: "Pamuk",
    darkwash: "Taman veš",
    delicatessilk: "Osetljivo/svila",
    delicatessilkmp: "Osetljivo/svila MP",
    drumclean70: "Čišćenje bubnja 70°",
    easycare: "Sintetika",
    goldencycle: "Golden Cycle",
    eco4060: "Eko 40-60",
    mix: "Mešani veš",
    outdoor: "Odeća za aktivnosti na otvorenom",
    rinse: "Ispiranje",
    sensitive: "Za osetljivu kožu",
    shirtsblouses: "Košulje/bluze",
    sportfitness: "Sportska garderoba",
    spindrain: "Centrifugiranje/ispumpavanje",
    steaming: "Para",
    super1530: "Ekstra kratko 15/30 min",
    wool: "Vuna",
    "dryer:bedlinens": "Posteljina",
    "dryer:coldrefresh": "Osvežavanje bez zagrevanja",
    "dryer:connecteddry": "Connected Dry",
    "dryer:delicates": "Osetljivo",
    "dryer:depthcare": "Održavanje: Dubinska nega",
    "dryer:downfeathers": "Perjana garderoba",
    "dryer:cottoneco": "Pamuk Eko",
    "dryer:ecocottoneu23": "Pamuk Eko (EU 2023)",
    "dryer:hygiene": "Higijena",
    "dryer:inbasket": "Vuna u korpi",
    "dryer:inbasketplushtoys": "Plišane igračke u korpi",
    "dryer:jeans": "Džins",
    "dryer:pillow": "Jastuci",
    "dryer:quickcare": "Održavanje: Brza nega",
    "dryer:shirtblouses": "Košulje/bluze",
    "dryer:silentdry": "Tiho sušenje",
    "dryer:sportswear": "Sportska garderoba",
    "dryer:super40": "Brzo 40 min",
    "dryer:synthetic": "Sintetika",
    "dryer:timecold": "Vremenski program - hladno sušenje",
    "dryer:timewarm": "Vremenski program - toplo sušenje",
    "dryer:towels": "Peškiri",
    "dryer:waterproof": "Impregnacija",
    "dryer:woolfinish": "Vuna finiš",
    auto1: "Auto 35-45°",
    auto2: "Auto 45-65°",
    auto3: "Auto 65-75°",
    eco50: "Eko 50°",
    glas40: "Staklo 40°",
    intensiv70: "Intenzivno 70°",
    intensivpower: "Pojačano intenzivno pranje",
    kurz60: "Brzo 60°",
    machinecare: "Nega mašine",
    mixedload: "Mešano punjenje",
    nightwash: "Noćno pranje",
    prerinse: "Pretpranje",
    quick45: "Brzo 45°",
    quick65: "Brzo 65°",
    quickd: "Brzi program D",
    super60: "Super 60°",
    "2dhotair": "2D vruć vazduh",
    "3dhotair": "3D vruć vazduh",
    airfry: "Prženje vrućim vazduhom",
    bottomheating: "Donje zagrevanje",
    defrost: "Odmrzavanje",
    grilllargearea: "Gril, velika površina",
    grillsmallarea: "Gril, mala površina",
    hotairgentle: "Blagi vruć vazduh",
    hotairgrilling: "Gril sa vrućim vazduhom",
    keepwarm: "Održavanje toplote",
    letrest: "Ostaviti da odstoji",
    pizzasetting: "Podešavanje za picu",
    preheating: "Prethodno zagrevanje",
    preheatovenware: "Zagrevanje posuđa",
    slowcook: "Sporo pečenje",
    topbottomheating: "Gornje/donje zagrevanje",
    topbottomheatingeco: "Gornje/donje zagrevanje Eko",
    drying: "Sušenje",
    easyclean: "EasyClean",
    pyrolysis: "Piroliza",
    "subsequentmode:continuecooking": "Nastavak kuvanja",
    "subsequentmode:keepwarm": "Održavanje toplote",
    "subsequentmode:leavetorest": "Ostaviti jelo da odstoji",
    "subsequentmode:startbaking": "Početak pečenja",
    belly: "Svinjska trbušina",
    bonelesslegoflambmedium: "Jagnjeći but bez kosti (srednje pečen)",
    bonelessporkneckjoint: "Svinjski vrat bez kosti",
    gooselegs: "Guščji bataci",
    jointofporkwithcracklingegshoulder: "Svinjska plećka sa hrskavom koricom",
    jointofveallean: "Posno teleće pečenje",
    jointofvealmarbled: "Prošarano teleće pečenje",
    legoflambonthebonewelldone: "Jagnjeći but sa kostima (dobro pečen)",
    meatloafmadefromfreshmincedmeat: "Rolat od mlevenog mesa",
    pavlova: "Pavlova torta",
    potroastedbeef: "Govedina dinstana u loncu",
    roastporkloin: "Svinjski kare",
    sirloinmedium: "Ramstek (srednje pečen)",
    sirloinrare: "Ramstek (slabo pečen)",
    slowroastjoint: "Pečenje na niskoj temperaturi",
    stewwithmeat: "Mesni gulaš",
    stewwithvegetables: "Varivo od povrća",
    turkeybreast: "Ćureće grudi",
    unstuffedduck: "Nepunjena patka",
    unstuffedsmallturkey: "Nepunjena mala ćurka",
    vealossobuco: "Teleća kolenica (osobuko)",
    bakesavouryfreshcookedingredients: "Slano zapečeno jelo",
    bonlessrolledshoulder: "Rolovana plećka bez kosti",
    rolledshoulderwithoutbone: "Rolovana plećka bez kosti",
    chickenparts: "Komadi piletine",
    chips: "Pomfrit",
    freshlasagne: "Sveže lazanje",
    fruitcrumble: "Voćni kolač sa mrvičastim posipom",
    halvedchicken: "Polovina pileta",
    loinjoint: "Komad karea",
    muffins: "Mafini",
    partcookedbreadrollsorbaguette: "Delimično pečene zemičke ili baget",
    pizzathickcrust1slicefrozen: "Pica sa debelim testom (zamrznuta)",
    pizzathincrust1slice: "Pica sa tankim testom",
    porkroast: "Svinjsko pečenje",
    potatogratinrawingredients4cmdeep: "Gratinirani krompir",
    roastwholefish: "Cela pečena riba",
    scones: "Skonsi",
    topsideandtoprump: "Goveđi but",
    turkeycrownbritishstyle: "Ćureće grudi na britanski način",
    wholebakedpotatoes: "Krompir pečen u komadu",
    beefroulade: "Juneća rolada",
    bonelesslegoflambwelldone: "Jagnjeći but bez kosti (dobro pečen)",
    bonelesslegofvenison: "Jeleći but bez kosti",
    frozendeeppanpizza: "Pica sa debelim testom (zamrznuta)",
    frozenlasagne: "Lazanje (zamrznute)",
    frozenthincrustpizza: "Pica sa tankim testom (zamrznuta)",
    goulash: "Gulaš",
    jointofporkwithcrackling: "Svinjsko pečenje sa hrskavom koricom",
    pastabake: "Zapečena testenina",
    pommesfrites: "Pomfrit",
    porkneckjoint: "Svinjski vrat",
    potatogratin: "Gratinirani krompir",
    unstuffedgoose: "Nepunjena guska",
    wholefish: "Cela riba",
    wholerabbit: "Ceo zec",
    boiledpotatoes: "Kuvani krompir",
    defrostfishfillet: "Odmrzavanje ribljeg filea",
    lasagnefrozen: "Lazanje (zamrznute)",
    longgrainrice: "Pirinač dugog zrna",
    pizzawiththinbaseonepizza: "Pica sa tankim testom",
    roastjoint: "Pečenje",
    unstuffedchicken: "Nepunjeno pile",
    vegetablesfresh: "Sveže povrće",
    vegetablesfrozen: "Zamrznuto povrće",
    powerlevelmode: "Stepen snage",
    hood_venting: "Provetravanje",
    hood_interval: "Intervalna ventilacija",
    hood_delayedshutoff: "Naknadni rad ventilatora",
    hood_automatic: "Automatski režim",
    "beverage:caffegrande": "Velika kafa",
    "beverage:caffelatte": "Kafe late",
    "beverage:cappuccino": "Kapučino",
    "beverage:coffee": "Kafa",
    "beverage:espresso": "Espreso",
    "beverage:espressodoppio": "Dupli espreso",
    "beverage:espressomacchiato": "Espreso makijato",
    "beverage:hotwater": "Vruća voda",
    "beverage:lattemacchiato": "Late makijato",
    "beverage:milkfroth": "Mlečna pena",
    "beverage:ristretto": "Ristreto",
    "beverage:warmmilk": "Toplo mleko",
    "beverage:xlcoffee": "Kafa XL",
    "coffeeworld:americano": "Amerikano",
    "coffeeworld:blackeye": "Black Eye",
    "coffeeworld:cafeaulait": "Café au Lait",
    "coffeeworld:cafeconleche": "Café con Leche",
    "coffeeworld:cafecortado": "Café Cortado",
    "coffeeworld:coldbrew": "Cold Brew",
    "coffeeworld:coldbrewmacchiato": "Cold Brew Macchiato",
    "coffeeworld:cortado": "Cortado",
    "coffeeworld:deadeye": "Dead Eye",
    "coffeeworld:doppio": "Doppio",
    "coffeeworld:flatwhite": "Flat White",
    "coffeeworld:galao": "Galão",
    "coffeeworld:garoto": "Garoto",
    "coffeeworld:grosserbrauner": "Großer Brauner",
    "coffeeworld:kaapi": "Kaapi",
    "coffeeworld:kleinerbrauner": "Kleiner Brauner",
    "coffeeworld:koffieverkeerd": "Koffie Verkeerd",
    "coffeeworld:redeye": "Red Eye",
    "coffeeworld:slowbrew": "Sporo pripremana kafa",
    "coffeeworld:verlaengerter": "Produžena kafa",
    "coffeeworld:verlaengerterbraun": "Produžena kafa sa mlekom",
    "coffeeworld:wienermelange": "Bečki melanž",
    "cleaningmodes:calcnclean": "Calc'n'Clean",
    "cleaningmodes:clean": "Čišćenje",
    "cleaningmodes:cleanbrewingunitmanually": "Čišćenje jedinice za kuvanje",
    "cleaningmodes:cleanbrewingunitmanuallydetailed": "Čišćenje jedinice za kuvanje (korak po korak)",
    "cleaningmodes:cleanoutletmanually": "Čišćenje izlaznog sistema za napitke",
    "cleaningmodes:descale": "Uklanjanje kamenca",
    "cleaningmodes:frostprotection": "Zaštita od smrzavanja",
    "cleaningmodes:removewaterfilter": "Uklanjanje filtera za vodu",
    "cleaningmodes:replacewaterfilter": "Zamena filtera za vodu",
    "cleaningmodes:rinsemilksystem": "Ispiranje sistema za mleko",
  },
};

// Unnamed favorites go last, after the real programs
const GROUP_ORDER = [
  "heatingmode",
  "microwave",
  "dish_automatic",
  "dish_recommendation",
  "cleaning",
  "beverage",
  "coffeeworld",
  "other",
  "favorite",
  "subsequentmode",
  "cleaningmodes",
];

const GROUP_ICONS = {
  favorite: "mdi:heart-outline",
  heatingmode: "mdi:heat-wave",
  microwave: "mdi:microwave",
  dish_automatic: "mdi:chef-hat",
  dish_recommendation: "mdi:book-open-variant",
  cleaning: "mdi:spray-bottle",
  subsequentmode: "mdi:timer-sand",
  beverage: "mdi:coffee",
  coffeeworld: "mdi:earth",
  cleaningmodes: "mdi:spray-bottle",
};

// Switches shown as program options
const OPTION_META = {
  // Washer options, named like in the Home Connect app
  switch_laundry_water_plus: { icon: "mdi:water-plus", it: "Water Plus", en: "Water Plus", de: "Wasser Plus", sk: "Viac vody", nl: "Water Plus", fr: "HydroPlus", cs: "Více vody", sr: "Више воде", "sr-Latn": "Više vode" },
  switch_laundry_prewash: { icon: "mdi:tray-arrow-up", it: "Prelavaggio", en: "Prewash", de: "Vorwäsche", sk: "Predpieranie", nl: "Voorwas", fr: "Prélavage", cs: "Předpírka", sr: "Претпрање", "sr-Latn": "Pretpranje" },
  switch_laundry_rinse_hold: { icon: "mdi:waves", it: "Ammollo a fine ciclo", en: "Rinse hold", de: "Spülstopp", sk: "Zastavenie po plákaní", nl: "Spoelstop", fr: "Arrêt cuve pleine", cs: "Zastavení po máchání", sr: "Заустављање испирања", "sr-Latn": "Zaustavljanje ispiranja" },
  switch_laundry_less_ironing: { icon: "mdi:iron-outline", it: "Stirameno", en: "Less ironing", de: "Bügelleicht", sk: "Menej žehlenia", nl: "Minder strijken", fr: "Repassage facile", cs: "Snadné žehlení", sr: "Мање пеглања", "sr-Latn": "Manje peglanja" },
  switch_laundry_soak: { icon: "mdi:bucket-outline", it: "Ammollo", en: "Soak", de: "Einweichen", sk: "Namáčanie", nl: "Inweken", fr: "Trempage", cs: "Namáčení", sr: "Потапање", "sr-Latn": "Potapanje" },
  switch_laundry_hygienic_steam: { icon: "mdi:kettle-steam-outline", it: "Vapore", en: "Steam", de: "Dampf", sk: "Hygienická para", nl: "Stoom", fr: "Vapeur", cs: "Hygienická pára", sr: "Хигијенска пара", "sr-Latn": "Higijenska para" },
  switch_laundry_intensive_plus: { icon: "mdi:shimmer", it: "Intensive Plus", en: "Intensive Plus", de: "Intensiv Plus", sk: "Intenzívne plus", nl: "Intensief Plus", fr: "Intensif Plus", cs: "Intenzivní plus", sr: "Интензивно Плус", "sr-Latn": "Intenzivno Plus" },
  switch_laundry_mini_load: { icon: "mdi:tshirt-crew-outline", it: "Mini", en: "Mini", de: "Mini", sk: "Malá náplň", nl: "Kleine belading", fr: "Mini charge", cs: "Malá náplň", sr: "Мала количина веша", "sr-Latn": "Mala količina veša" },
  switch_laundry_silent_mode: { icon: "mdi:weather-night", it: "Silenzioso", en: "Silent", de: "Leise", sk: "Tichý režim", nl: "Stil", fr: "Silencieux", cs: "Tichý režim", sr: "Тихи режим", "sr-Latn": "Tihi režim" },
  switch_laundry_silent_wash: { icon: "mdi:weather-night", it: "Silenzioso", en: "Silent", de: "Leise", sk: "Tiché pranie", nl: "Stil wassen", fr: "Silencieux", cs: "Tiché praní", sr: "Тихо прање", "sr-Latn": "Tiho pranje" },
  switch_laundry_speed_perfect: { icon: "mdi:speedometer", it: "SpeedPerfect", en: "SpeedPerfect", de: "SpeedPerfect", sk: "SpeedPerfect", nl: "SpeedPerfect", fr: "SpeedPerfect", cs: "SpeedPerfect", sr: "SpeedPerfect", "sr-Latn": "SpeedPerfect" },
  switch_laundry_common_speed_perfect: { icon: "mdi:speedometer", it: "SpeedPerfect", en: "SpeedPerfect", de: "SpeedPerfect", sk: "SpeedPerfect", nl: "SpeedPerfect", fr: "SpeedPerfect", cs: "SpeedPerfect", sr: "SpeedPerfect", "sr-Latn": "SpeedPerfect" },
  switch_laundry_water_and_rinse_plus1: { icon: "mdi:water-sync", it: "Acqua e risciacquo +1", en: "Water and rinse +1", de: "Wasser und Spülen +1", sk: "Viac vody a jedno plákanie navyše", nl: "Water Plus en extra spoelbeurt", fr: "Eau et rinçage +1", cs: "Více vody a máchání +1", sr: "Више воде и додатно испирање 1", "sr-Latn": "Više vode i dodatno ispiranje 1" },
  switch_laundry_disinfectant: { icon: "mdi:bottle-tonic-plus-outline", it: "Disinfettante", en: "Disinfectant", de: "Desinfektion", sk: "Dezinfekčný prostriedok", nl: "Desinfectiemiddel", fr: "Désinfectant", cs: "Dezinfekční prostředek", sr: "Средство за дезинфекцију", "sr-Latn": "Sredstvo za dezinfekciju" },
  switch_laundry_low_temperature_hygiene: { icon: "mdi:shield-check-outline", it: "Igiene a bassa temperatura", en: "Low temperature hygiene", de: "Hygiene bei niedriger Temperatur", sk: "Hygiena pri nízkej teplote", nl: "Hygiëne bij lage temperatuur", fr: "Hygiène basse température", cs: "Hygiena při nízké teplotě", sr: "Хигијена на ниским температурама", "sr-Latn": "Higijena na niskim temperaturama" },
  switch_laundry_rinse_plus: { icon: "mdi:water-sync", it: "Risciacquo extra", en: "Rinse plus", de: "Spülen Plus", sk: "Prídavné plákanie", nl: "Extra spoelen", fr: "Rinçage plus", cs: "Extra máchání", sr: "Додатно испирање", "sr-Latn": "Dodatno ispiranje" },
  switch_laundry_idos1_active: { icon: "mdi:bottle-tonic-outline", it: "i-DOS 1", en: "i-DOS 1", de: "i-DOS 1", sk: "i-DOS 1", nl: "i-DOS 1", fr: "i-DOS 1", cs: "i-DOS 1", sr: "i-DOS 1", "sr-Latn": "i-DOS 1", live: true },
  switch_laundry_idos2_active: { icon: "mdi:bottle-tonic-outline", it: "i-DOS 2", en: "i-DOS 2", de: "i-DOS 2", sk: "i-DOS 2", nl: "i-DOS 2", fr: "i-DOS 2", cs: "i-DOS 2", sr: "i-DOS 2", "sr-Latn": "i-DOS 2", live: true },
  switch_half_load: { icon: "mdi:circle-half-full", it: "Mezzo carico", en: "Half load", de: "Halbe Beladung", sk: "Polovičná náplň", nl: "Halve belading", fr: "Demi-charge", cs: "Poloviční náplň", sr: "Половично пуњење", "sr-Latn": "Polovično punjenje" },
  // Dryer options
  switch_laundry_gentle: { icon: "mdi:feather", it: "Delicato", en: "Gentle", de: "Schonen", sk: "Šetrné", nl: "Behoedzaam", fr: "Délicat", cs: "Šetrné", sr: "Благо сушење", "sr-Latn": "Blago sušenje" },
  switch_laundry_hygiene: { icon: "mdi:shield-check-outline", it: "Igiene", en: "Hygiene", de: "Hygiene", sk: "Hygiena", nl: "Hygiëne", fr: "Hygiène", cs: "Hygiena", sr: "Хигијена", "sr-Latn": "Higijena" },
  switch_laundry_wrinkle_guard_boost: { icon: "mdi:hanger", it: "Antipiega boost", en: "Wrinkle guard boost", de: "Knitterschutz Boost", sk: "Zvýšená ochrana proti pokrčeniu", nl: "Extra kreukbescherming", fr: "Antifroissage plus", cs: "Zvýšená ochrana proti pomačkání", sr: "Појачана заштита од гужвања", "sr-Latn": "Pojačana zaštita od gužvanja" },
  switch_hygiene_plus: { icon: "mdi:shimmer", it: "Hygiene Plus", en: "Hygiene Plus", de: "Hygiene Plus", sk: "Hygiena plus", nl: "Hygiëne Plus", fr: "HygiènePlus", cs: "Hygiena Plus", sr: "Хигијена Плус", "sr-Latn": "Higijena Plus" },
  switch_zeolite_dry: { icon: "mdi:glass-wine", it: "CrystalDry", en: "CrystalDry", de: "CrystalDry", sk: "CrystalDry", nl: "CrystalDry", fr: "CrystalDry", cs: "CrystalDry", sr: "CrystalDry", "sr-Latn": "CrystalDry" },
  switch_vario_speed: { icon: "mdi:rabbit", it: "VarioSpeed", en: "VarioSpeed", de: "VarioSpeed", sk: "VarioSpeed", nl: "VarioSpeed", fr: "VarioSpeed", cs: "VarioSpeed", sr: "VarioSpeed", "sr-Latn": "VarioSpeed" },
  switch_vario_speed_plus: { icon: "mdi:rabbit", it: "VarioSpeed Plus", en: "VarioSpeed Plus", de: "VarioSpeed Plus", sk: "VarioSpeed Plus", nl: "VarioSpeed Plus", fr: "VarioSpeed Plus", cs: "VarioSpeed Plus", sr: "VarioSpeed Plus", "sr-Latn": "VarioSpeed Plus", live: true },
  switch_silence_on_demand: { icon: "mdi:volume-off", it: "Silenzio su richiesta", en: "Silence on demand", de: "Leise auf Knopfdruck", sk: "Tichý režim na požiadanie", nl: "Stil op verzoek", fr: "Silence à la demande", cs: "Tichý režim na vyžádání", sr: "Привремено утишавање", "sr-Latn": "Privremeno utišavanje", live: true },
  switch_extra_dry: { icon: "mdi:heat-wave", it: "Asciugatura extra", en: "Extra dry", de: "Extra Trocken", sk: "Extra suché", nl: "Extra droog", fr: "Séchage extra", cs: "Extra suché", sr: "Додатно сушење", "sr-Latn": "Dodatno sušenje" },
  switch_oven_fast_pre_heat: { icon: "mdi:fast-forward", it: "Preriscaldamento rapido", en: "Fast preheat", de: "Schnellaufheizen", sk: "Rýchle predhrievanie", nl: "Snel voorverwarmen", fr: "Préchauffage rapide", cs: "Rychlé předehřátí", sr: "Брзо загревање", "sr-Latn": "Brzo zagrevanje" },
  switch_oven_steam_boost: { icon: "mdi:weather-fog", it: "Getto di vapore", en: "Steam boost", de: "Dampfstoß", sk: "Parný impulz", nl: "Extra stoom", fr: "Ajout de vapeur", cs: "Parní ráz", sr: "Додатак паре", "sr-Latn": "Dodatak pare" },
  switch_oven_cavity_light: { icon: "mdi:lightbulb-outline", it: "Luce interna", en: "Oven light", de: "Backofenlicht", sk: "Osvetlenie rúry", nl: "Ovenverlichting", fr: "Éclairage du four", cs: "Osvětlení trouby", sr: "Осветљење рерне", "sr-Latn": "Osvetljenje rerne", live: true },
  switch_child_lock: { icon: "mdi:lock-outline", it: "Blocco bambini", en: "Child lock", de: "Kindersicherung", sk: "Detský zámok", nl: "Kinderbeveiliging", fr: "Sécurité enfants", cs: "Dětská pojistka", sr: "Заштита за децу", "sr-Latn": "Zaštita za decu", live: true },
  // Hood: lights and settings that change while the fan runs
  light_cooking_lighting: { icon: "mdi:lightbulb-outline", it: "Luce", en: "Light", de: "Licht", sk: "Svetlo", nl: "Licht", fr: "Éclairage", cs: "Světlo", sr: "Осветљење", "sr-Latn": "Osvetljenje", live: true },
  light_cooking_ambient_lighting: { icon: "mdi:lightbulb-night-outline", it: "Luce d'ambiente", en: "Ambient light", de: "Umgebungslicht", sk: "Okolité svetlo", nl: "Sfeerverlichting", fr: "Éclairage d'ambiance", cs: "Ambientní osvětlení", sr: "Амбијентално осветљење", "sr-Latn": "Ambijentalno osvetljenje", live: true },
  switch_hood_silence_mode: { icon: "mdi:volume-low", it: "Silenzioso", en: "Silence mode", de: "Leisemodus", sk: "Tichý režim", nl: "Stille modus", fr: "Mode silencieux", cs: "Tichý režim", sr: "Тихи режим", "sr-Latn": "Tihi režim", live: true },
  switch_hood_boost: { icon: "mdi:fan-plus", it: "Boost", en: "Boost", de: "Boost", sk: "Boost", nl: "Boost", fr: "Intensif", cs: "Boost", sr: "Појачани режим", "sr-Latn": "Pojačani režim", live: true },
  switch_multiple_beverages: { icon: "mdi:coffee-outline", it: "Doppia tazza", en: "Double cup", de: "Doppelte Tasse", sk: "Dvojitá šálka", nl: "Dubbele kop", fr: "Deux tasses", cs: "Dvojitý šálek", sr: "Две шоље", "sr-Latn": "Dve šolje" },
  switch_super_refrigerator: { icon: "mdi:snowflake", it: "Super raffreddamento", en: "Super cool", de: "Superkühlen", sk: "Super chladenie", nl: "Superkoelen", fr: "Super réfrigération", cs: "Super chlazení", sr: "Супер хлађење", "sr-Latn": "Super hlađenje" },
  switch_super_freezer: { icon: "mdi:snowflake-variant", it: "Super congelamento", en: "Super freeze", de: "Supergefrieren", sk: "Super mrazenie", nl: "Supervriezen", fr: "Super congélation", cs: "Super mrazení", sr: "Супер замрзавање", "sr-Latn": "Super zamrzavanje" },
  switch_refrigerator_eco: { icon: "mdi:leaf", it: "Eco", en: "Eco", de: "Eco", sk: "Eco", nl: "Eco", fr: "Eco", cs: "Eco", sr: "Еко", "sr-Latn": "Eko" },
  switch_refrigerator_vacation: { icon: "mdi:palm-tree", it: "Vacanze", en: "Vacation", de: "Urlaub", sk: "Dovolenka", nl: "Vakantie", fr: "Vacances", cs: "Dovolená", sr: "Одмор", "sr-Latn": "Odmor" },
  switch_refrigerator_fresh_mode: { icon: "mdi:food-apple-outline", it: "Fresco", en: "Fresh", de: "Frische", sk: "Čerstvosť", nl: "Vers", fr: "Fraîcheur", cs: "Čerstvost", sr: "Свежина", "sr-Latn": "Svežina" },
  switch_refrigerator_dispenser_enabled: { icon: "mdi:water-pump", it: "Erogatore", en: "Dispenser", de: "Spender", sk: "Dávkovač", nl: "Dispenser", fr: "Distributeur", cs: "Dávkovač", sr: "Диспензер", "sr-Latn": "Dispenzer" },
  switch_refrigerator_dispenser_party_mode: { icon: "mdi:party-popper", it: "Modalità festa", en: "Party mode", de: "Partymodus", sk: "Párty režim", nl: "Feestmodus", fr: "Mode fête", cs: "Párty režim", sr: "Режим за забаву", "sr-Latn": "Režim za zabavu" },
  light_internal: { icon: "mdi:lightbulb-outline", it: "Luce interna", en: "Interior light", de: "Innenbeleuchtung", sk: "Vnútorné osvetlenie", nl: "Binnenverlichting", fr: "Éclairage intérieur", cs: "Vnitřní osvětlení", sr: "Унутрашње светло", "sr-Latn": "Unutrašnje svetlo" },
};

// Switches that are not program options
const OPTION_EXCLUDE = new Set([
  "switch_power_state",
  "switch_child_lock",
  "switch_oven_child_lock",
  "switch_backend_connection",
  "switch_door_light_ring",
  "switch_drum_light",
]);

// Both integrations categorize these dishwasher program options as config entities,
// but they are still runtime controls and belong in the option button row.
const OPTION_CONFIG_ALLOW = new Set(["switch_extra_dry", "switch_zeolite_dry"]);

const HOB_ZONES = [
  { id: "200", name: "RearLeft" },
  { id: "100", name: "FrontLeft" },
  { id: "120", name: "Left" },
  // The large middle zone of 80 cm hobs such as the Bosch PXV875DV1E
  { id: "500", name: "Center" },
  { id: "300", name: "RearRight" },
  { id: "400", name: "FrontRight" },
  { id: "340", name: "Right" },
];

const HOB_LEVELS = [
  "KeepWarm",
  "10", "15", "20", "25", "30", "35", "40", "45", "50",
  "55", "60", "65", "70", "75", "80", "85", "90",
  "Boost1", "Boost2",
];

const RUNNING = new Set(["Run", "Pause", "DelayedStart", "ActionRequired", "Aborting"]);

// Versions of the integration differ: Home Connect Local by chris-mc1 and the fork by
// vemboy200 name some entities differently. The cards use the first key and fall back
// to the others when it's missing.
const KEY_ALIASES = {
  button_oven_pause: ["button_pause_program"],
  button_oven_resume: ["button_resume_program"],
  sensor_oven_current_temperature: ["sensor_oven_current_temperature_group"],
  switch_oven_cavity_light: ["light_oven_cavity"],
  binary_sensor_oven_program_finished: ["binary_sensor_program_finished"],
  number_oven_start_in_relative: ["number_start_in"],
  sensor_energy_consumed: ["sensor_energy_consumed_total"],
  sensor_water_consumed: ["sensor_water_consumed_total"],
};

// Some versions report states in lower case (run, mainwash, keepwarm)
const OP_STATES = ["Inactive", "Ready", "DelayedStart", "Run", "Pause", "ActionRequired", "Finished", "Error", "Aborting"];
const OP_BY_LOWER = Object.fromEntries(OP_STATES.map((state) => [state.toLowerCase(), state]));
const HOB_LEVEL_BY_LOWER = { off: "Off", keepwarm: "KeepWarm", boost1: "Boost1", boost2: "Boost2" };
const normalizeLevel = (level) => (level == null ? level : (HOB_LEVEL_BY_LOWER[String(level).toLowerCase()] ?? String(level)));

// Hob zones come either with one translation key per zone (sensor_hob_zone_100_state)
// or with a key shared by all zones and the zone number in the entity name
const ZONE_PARTS = {
  state: "state",
  power_level: "level",
  remaining_time: "remaining",
  remaining_program_time: "remaining",
  residual_heat: "residual",
};

function zoneNumber(text) {
  const value = String(text ?? "");
  const named = value.match(/zon[a-z]*[_\s]*(\d{3})(?!\d)/i);
  if (named) return named[1];
  const numbers = [...value.matchAll(/(?:^|\D)(\d{3})(?=\D|$)/g)];
  return numbers.length ? numbers.at(-1)[1] : undefined;
}

function hobZonePart(entry, stateObj) {
  const key = entry.translation_key;
  let m = key.match(/^(?:binary_)?sensor_hob_zone_(\d+)_(state|power_level|remaining_time|remaining_program_time|residual_heat)$/);
  if (m) return { zone: m[1], part: ZONE_PARTS[m[2]] };
  m = key.match(/^sensor_hob_zone_(state|power_level|remaining_program_time)$/);
  if (!m) return null;
  const zone = zoneNumber(entry.entity_id) ?? zoneNumber(stateObj?.attributes.friendly_name);
  return zone ? { zone, part: ZONE_PARTS[m[1]] } : null;
}

// The total consumption sensors behind the consumption sheet
const USAGE_METRICS = {
  energy: { total: "sensor_energy_consumed", icon: "mdi:lightning-bolt", unit: "kWh", digits: 1, color: "var(--amber-color, #ffc107)" },
  water: { total: "sensor_water_consumed", icon: "mdi:water", unit: "L", digits: 0, color: "var(--blue-color, #2196f3)" },
};

// Selects stepped through with minus and plus, limited to the values that make sense
// there: the "ul" values are for US appliances
const OPTION_STEPS = {
  select_laundry_option_temperature: (option) => /^(cold|gc\d+)$/.test(option),
  select_laundry_spin_speed: (option) => /^(off|rpm\d+)$/.test(option),
  select_laundry_soak_temperature: (option) => /^(cold|gc\d+)$/.test(option),
  select_laundry_spin_speed_before_drying: (option) => /^(off|rpm\d+)$/.test(option),
  // Only the durations: the dryer card turns the wrinkle guard on and off with its own button
  select_laundry_wrinkle_guard: (option) => /^min\d+$/.test(option),
};

// The values a stepper goes through, lowest first. Home Connect Local by chris-mc1 can list
// them sorted as text (min120 before min30), so the numbered ones are sorted by number.
function stepOptions(key, options = []) {
  const allowed = options.filter(OPTION_STEPS[key] || (() => true));
  const number = (option) => Number(String(option).match(/(\d+)(?:dc|df)?$/)?.[1] ?? NaN);
  const plain = allowed.filter((option) => Number.isNaN(number(option)));
  const numbered = allowed.filter((option) => !Number.isNaN(number(option))).sort((a, b) => number(a) - number(b));
  return [...plain, ...numbered];
}

// "2h" or "90min", as used by the fork's "Delay start" select
function delayOptionSeconds(option) {
  const m = String(option ?? "").match(/^\+?(\d+)\s*(h|min)$/i);
  if (!m) return 0;
  return Number(m[1]) * (m[2].toLowerCase() === "h" ? 3600 : 60);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const HA_COLORS = new Set([
  "primary", "accent", "red", "pink", "purple", "deep-purple", "indigo", "blue",
  "light-blue", "cyan", "teal", "green", "light-green", "lime", "yellow", "amber",
  "orange", "deep-orange", "brown", "light-grey", "grey", "dark-grey", "blue-grey",
  "black", "white", "disabled",
]);
const colorVar = (color) => (HA_COLORS.has(color) ? `var(--${color}-color)` : color);

const UNIT_SECONDS = { ms: 0.001, s: 1, min: 60, h: 3600, d: 86400 };

function toSeconds(stateObj) {
  if (!stateObj || UNAVAILABLE.has(stateObj.state)) return null;
  const value = Number(stateObj.state);
  if (!Number.isFinite(value)) return null;
  return value * (UNIT_SECONDS[stateObj.attributes.unit_of_measurement] ?? 1);
}

// Duration as a big number and a unit: 42 min, 1:24 h
function splitDuration(sec) {
  if (sec == null) return null;
  const minutes = Math.max(0, Math.round(sec / 60));
  if (minutes < 60) return { value: String(minutes), unit: "min" };
  return { value: `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`, unit: "h" };
}

function durationText(sec) {
  const d = splitDuration(sec);
  return d ? `${d.value} ${d.unit}` : "";
}

// Microwave times with the seconds, as on its display: 0:45 min, 12:00 min
function clockDuration(sec) {
  if (sec == null) return null;
  const s = Math.max(0, Math.round(sec));
  if (s >= 3600) return splitDuration(s);
  return { value: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, unit: "min" };
}

// The microwave takes finer steps: 10 s up to a minute, 30 s up to five, then minutes
function microwaveStep(sec, direction) {
  const s = direction > 0 ? sec : sec - 1;
  return s < 60 ? 10 : s < 300 ? 30 : 60;
}

// The kitchen timer to the second, as the appliance shows it: 4:59 min, 1:15:00 h
function timerClock(sec) {
  const s = Math.max(0, Math.round(sec));
  if (s < 3600) return clockDuration(s);
  const pad = (n) => String(n).padStart(2, "0");
  return { value: `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`, unit: "h" };
}

// Kitchen timer steps: a minute up to 10, five minutes up to an hour, then a quarter of an hour
function timerStep(sec, direction) {
  const s = direction > 0 ? sec : sec - 1;
  return s < 600 ? 60 : s < 3600 ? 300 : 900;
}

// Seconds since a time in milliseconds or a state's timestamp, 0 if unknown
function secondsSince(time) {
  const t = typeof time === "number" ? time : Date.parse(time);
  return Number.isFinite(t) ? Math.max(0, (Date.now() - t) / 1000) : 0;
}

const normalize = (text) =>
  String(text).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Program keys start with the type of appliance. A favourite the appliance has named shows
// with its name instead: from fork 2.0.0b7, and before when the name was known at setup.
const PROGRAM_KEY = /^(laundrycare|dishcare|cooking|consumerproducts|refrigeration|bsh_common|favorite)_/;

function programInfo(key) {
  let m = key.match(/^favorite_0*(\d+)$/);
  if (m) return { group: "favorite", id: key, n: Number(m[1]) };
  if (!key.includes(".") && !PROGRAM_KEY.test(key)) return { group: "favorite", id: key, name: key };
  m = key.match(/^cooking_oven_program_(heatingmode|cleaning|subsequentmode)_(.+)$/);
  if (m) return { group: m[1], id: m[2] };
  // A dish cooked with the microwave has the same name as in the oven: Conv.Microwave.SirloinMedium
  m = key.match(/^cooking_oven_program_dish_(automatic|recommendation)_[a-z]+_(?:microwave_)?(.+)$/);
  if (m) return { group: `dish_${m[1]}`, id: m[2] };
  // The power of the microwave is the program: Microwave.600Watt, Microwave.Max
  m = key.match(/^cooking_oven_program_microwave_(.+)$/);
  if (m) return { group: "microwave", id: m[1] };
  m = key.match(/^consumerproducts_coffeemaker_program_(beverage|coffeeworld|cleaningmodes)_(.+)$/);
  if (m) return { group: m[1], id: m[2] };
  m = key.match(/^laundrycare_[a-z]+_program_(.+)$/);
  if (m) return { group: "other", id: m[1].split("_").pop() };
  m = key.match(/^dishcare_[a-z]+_program_(.+)$/);
  if (m) return { group: "other", id: m[1] };
  m = key.match(/^cooking_[a-z]+_program_(.+)$/);
  if (m) return { group: "other", id: m[1] };
  return { group: "other", id: key.split(".").pop() };
}

function humanize(id) {
  const text = id.replace(/([a-z])(\d)/g, "$1 $2").replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Hob level as shown on the appliance display: 50 -> 5, 55 -> 5.5
function hobLevelNumber(level) {
  const n = Number(level);
  return Number.isFinite(n) ? n / 10 : null;
}

function hobLevelIndex(level) {
  if (!level || level === "Off") return 0;
  if (level === "KeepWarm") return 1;
  if (level === "Boost1") return 20;
  if (level === "Boost2") return 21;
  return Number(level) / 5;
}

function findDevices(hass, models) {
  const ids = new Set(
    Object.values(hass?.entities || {})
      .filter((e) => e.platform === DOMAIN && e.device_id)
      .map((e) => e.device_id),
  );
  return [...ids]
    .map((id) => hass.devices?.[id])
    .filter((d) => d && models.includes(d.model));
}

function fire(node, type, detail) {
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

function navigate(path) {
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
}

// Patch the existing DOM instead of replacing it, so transitions and focus survive.
function morph(parent, html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  patchChildren(parent, template.content);
}

function patchChildren(target, source) {
  const current = [...target.childNodes];
  const next = [...source.childNodes];
  next.forEach((node, i) => {
    const old = current[i];
    if (!old) {
      target.appendChild(node);
      return;
    }
    if (old.nodeType !== node.nodeType || old.nodeName !== node.nodeName) {
      target.replaceChild(node, old);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      if (old.nodeValue !== node.nodeValue) old.nodeValue = node.nodeValue;
      return;
    }
    for (const { name } of [...old.attributes]) {
      if (!node.hasAttribute(name)) old.removeAttribute(name);
    }
    for (const { name, value } of [...node.attributes]) {
      if (old.getAttribute(name) !== value) old.setAttribute(name, value);
    }
    if ("disabled" in old) old.disabled = node.hasAttribute("disabled");
    patchChildren(old, node);
  });
  for (let i = current.length - 1; i >= next.length; i--) target.removeChild(current[i]);
}

// 270° dial, like the Home Assistant thermostat card
function dial({ pct = 0, marker = null, knob = false, color = "var(--accent)", label = "", big = "", unit = "", sub = "", gap = "" }) {
  const r = 96;
  const circumference = 2 * Math.PI * r;
  const length = circumference * 0.75;
  const value = clamp(pct, 0, 1) * length;
  const point = (p) => {
    const angle = ((135 + 270 * clamp(p, 0, 1)) * Math.PI) / 180;
    return [(120 + r * Math.cos(angle)).toFixed(1), (120 + r * Math.sin(angle)).toFixed(1)];
  };
  let markerSvg = "";
  // Like the thermostat card: the current value is a small dot on the track,
  // the value you set has the handle at the end of the arc
  if (marker != null) {
    const [x, y] = point(marker);
    markerSvg += `<circle class="marker" cx="${x}" cy="${y}" r="3.5"></circle>`;
  }
  if (knob) {
    const [x, y] = point(pct);
    markerSvg += `<circle class="knob" cx="${x}" cy="${y}" r="12" style="fill:${color}"></circle>
      <circle class="knob-center" cx="${x}" cy="${y}" r="7.5"></circle>`;
  }
  return `
    <div class="dial ${knob ? "with-knob" : ""}">
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <circle class="track" cx="120" cy="120" r="${r}" transform="rotate(135 120 120)"
          style="stroke-dasharray:${length.toFixed(1)} ${circumference.toFixed(1)}"></circle>
        <circle class="value" cx="120" cy="120" r="${r}" transform="rotate(135 120 120)"
          style="stroke:${color};stroke-dasharray:${value.toFixed(1)} ${circumference.toFixed(1)};opacity:${value < 0.5 ? 0 : 1}"></circle>
        ${markerSvg}
      </svg>
      <div class="dial-center">
        <div class="dial-label">${label}</div>
        <div class="big">${big}${unit ? `<span class="unit">${unit}</span>` : ""}</div>
        <div class="dial-sub">${sub}</div>
      </div>
      ${gap ? `<div class="dial-gap">${gap}</div>` : ""}
    </div>`;
}

// ---------------------------------------------------------------------------
// Styles, aligned with the Home Assistant tile card, features and dialogs
// ---------------------------------------------------------------------------

const STYLES = `
  :host {
    display: block;
    --control: color-mix(in srgb, var(--disabled-color, #bdbdbd) 20%, transparent);
    --control-hover: color-mix(in srgb, var(--disabled-color, #bdbdbd) 32%, transparent);
    --inactive: var(--state-inactive-color, var(--disabled-text-color, #9e9e9e));
    --on-accent: var(--text-primary-color, #fff);
    --radius: var(--feature-border-radius, 12px);
  }
  ha-card { height: 100%; box-sizing: border-box; overflow: hidden; }
  .card {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 12px;
    container-type: inline-size;
    font-family: var(--ha-font-family-body, Roboto, Noto, sans-serif);
    color: var(--primary-text-color);
    -webkit-font-smoothing: antialiased;
  }
  button {
    font: inherit;
    color: inherit;
    background: none;
    border: none;
    margin: 0;
    padding: 0;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  button:disabled { cursor: default; }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

  /* Header, like the tile card */
  .header { display: flex; align-items: center; gap: 10px; min-height: 40px; }
  .tile-icon {
    flex: none;
    width: 36px;
    height: 36px;
    border-radius: var(--tile-icon-border-radius, 50%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--tile-color);
    background: color-mix(in srgb, var(--tile-color) 20%, transparent);
    transition: color 180ms ease-in-out, background-color 180ms ease-in-out;
    --mdc-icon-size: 24px;
  }
  .tile-info { flex: 1; min-width: 0; display: flex; flex-direction: column; cursor: pointer; }
  .name, .secondary { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .name { font-size: var(--ha-font-size-m, 14px); font-weight: var(--ha-font-weight-medium, 500); line-height: 20px; letter-spacing: 0.1px; }
  .secondary { font-size: var(--ha-font-size-s, 12px); line-height: 16px; letter-spacing: 0.4px; color: var(--secondary-text-color); }
  .icon-btn {
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--secondary-text-color);
    transition: background-color 180ms, color 180ms;
    --mdc-icon-size: 22px;
  }
  .icon-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--primary-text-color) 8%, transparent); }
  .icon-btn.on { color: var(--accent); }
  .icon-btn:disabled { opacity: 0.45; }

  /* Dial */
  .dial { position: relative; width: 100%; max-width: 248px; aspect-ratio: 1; margin: -4px auto -12px; }
  .dial svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .dial .track, .dial .value { fill: none; stroke-width: 16; stroke-linecap: round; }
  .dial .track { stroke: color-mix(in srgb, var(--disabled-color, #bdbdbd) 30%, transparent); }
  .dial .value { transition: stroke-dasharray 700ms cubic-bezier(0.2, 0, 0, 1), stroke 300ms, opacity 300ms; }
  .dial .marker { fill: var(--primary-text-color); opacity: 0.6; }
  .dial .knob-center { fill: var(--white-color, #fff); }
  /* The handle moves at once with the buttons, so the arc does too */
  .dial.with-knob .value { transition: stroke 300ms, opacity 300ms; }
  .dial-center {
    position: absolute;
    inset: 20% 12% 24%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }
  .dial-label, .dial-sub {
    max-width: 100%;
    font-size: var(--ha-font-size-m, 14px);
    line-height: 20px;
    color: var(--secondary-text-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* The arc closes in at the top: a long phase takes two lines instead of touching it */
  .dial-label {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    max-width: min(100%, max(76%, 134px));
    padding: 2px 0;
    line-height: 16px;
    white-space: normal;
    text-wrap: balance;
  }
  .dial-label:empty { padding: 0; }
  .big {
    display: flex;
    align-items: flex-start;
    justify-content: center;
    font-size: 57px;
    line-height: 64px;
    font-weight: 400;
    letter-spacing: -0.25px;
    font-variant-numeric: tabular-nums;
    --mdc-icon-size: 56px;
  }
  .big .unit { font-size: 22px; line-height: 32px; margin: 4px 0 0 4px; letter-spacing: 0; }
  .big.pending { color: var(--accent); }
  .dial-gap {
    position: absolute;
    left: 50%;
    bottom: 3%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 20px;
    font-size: var(--ha-font-size-m, 14px);
    font-weight: 500;
    color: var(--secondary-text-color);
  }
  .round-btn {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid var(--outline-color, color-mix(in srgb, var(--primary-text-color) 24%, transparent));
    display: flex;
    align-items: center;
    justify-content: center;
    --mdc-icon-size: 22px;
    transition: background-color 180ms;
  }
  .round-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--primary-text-color) 8%, transparent); }
  .round-btn:disabled { opacity: 0.38; }

  /* Compact view */
  .compact { display: flex; flex-direction: column; gap: 6px; }
  .compact-line { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; line-height: 20px; }
  .compact-line .strong { font-weight: 500; }
  .compact-line .muted { color: var(--secondary-text-color); }
  .bar { height: 8px; border-radius: 4px; background: color-mix(in srgb, var(--disabled-color, #bdbdbd) 30%, transparent); overflow: hidden; }
  .bar > div { height: 100%; border-radius: 4px; background: var(--accent); transition: width 700ms cubic-bezier(0.2, 0, 0, 1); }

  /* Stats */
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; text-align: center; }
  .stat-label { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
  .stat-value { font-size: 16px; line-height: 24px; font-weight: 500; font-variant-numeric: tabular-nums; }

  /* Controls, like the tile card features */
  .controls { display: flex; flex-direction: column; gap: 8px; }
  .ctrl {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 0;
    height: 42px;
    padding: 0 14px;
    border-radius: var(--radius);
    background: var(--control);
    font-size: var(--ha-font-size-m, 14px);
    font-weight: 500;
    line-height: 20px;
    transition: background-color 180ms, color 180ms, opacity 180ms;
    --mdc-icon-size: 20px;
  }
  .ctrl:hover:not(:disabled) { background: var(--control-hover); }
  .ctrl:disabled { opacity: 0.45; }
  .ctrl.primary { background: var(--accent); color: var(--on-accent); }
  .ctrl.confirm { background: var(--error-color, #db4437); color: #fff; }
  .ctrl.primary:hover:not(:disabled) { background: color-mix(in srgb, var(--accent) 88%, var(--primary-text-color)); }
  .ctrl.tonal { background: color-mix(in srgb, var(--accent) 20%, transparent); }
  .ctrl.tonal ha-icon { color: var(--accent); }
  .ctrl.tonal:hover:not(:disabled) { background: color-mix(in srgb, var(--accent) 28%, transparent); }
  .ctrl span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .actions { display: flex; gap: 8px; }
  .actions .ctrl { flex: 1; }
  .actions .ctrl.icon-only { flex: 0 0 56px; padding: 0; }

  .options { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .opt { justify-content: flex-start; height: 44px; padding: 0 12px; font-weight: 400; }
  .opt ha-icon { color: var(--secondary-text-color); transition: color 180ms; }
  .opt.active { background: color-mix(in srgb, var(--accent) 20%, transparent); }
  .opt.active ha-icon { color: var(--accent); }
  .opt.active:hover:not(:disabled) { background: color-mix(in srgb, var(--accent) 28%, transparent); }

  .select {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 52px;
    padding: 6px 12px;
    box-sizing: border-box;
    border-radius: var(--radius);
    background: var(--control);
    text-align: left;
    transition: background-color 180ms;
    --mdc-icon-size: 22px;
  }
  .select:hover:not(:disabled) { background: var(--control-hover); }
  .select:disabled { opacity: 0.45; }
  .select > ha-icon { color: var(--accent); flex: none; }
  .select .chev { color: var(--secondary-text-color); margin-left: auto; }
  .sel-text { display: flex; flex-direction: column; min-width: 0; }
  .sel-text .lbl { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
  .sel-text .val { font-size: 15px; line-height: 20px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .row { display: flex; align-items: center; gap: 12px; min-height: 42px; }
  .row-label { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; font-size: var(--ha-font-size-m, 14px); line-height: 20px; }
  .row-label ha-icon { color: var(--secondary-text-color); flex: none; --mdc-icon-size: 22px; padding: 0 1px; }
  .row-label span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .stepper { flex: none; display: flex; align-items: center; width: 164px; height: 42px; border-radius: var(--radius); background: var(--control); }
  .stepper button { flex: none; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: var(--radius); transition: background-color 180ms; --mdc-icon-size: 20px; }
  .stepper button:hover:not(:disabled) { background: var(--control); }
  .stepper button:disabled { opacity: 0.35; }
  .stepper .num { flex: 1; text-align: center; font-size: var(--ha-font-size-m, 14px); font-weight: 500; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .stepper.pending .num, .stepper.live .num { color: var(--accent); }
  .row .ctrl.square { flex: none; width: 42px; padding: 0; }
  .segmented { flex: none; display: flex; height: 42px; min-width: 164px; border-radius: var(--radius); background: var(--control); overflow: hidden; }
  .segmented button { flex: 1 1 auto; min-width: 40px; padding: 0 10px; white-space: nowrap; font-size: var(--ha-font-size-m, 14px); font-weight: 500; border-radius: var(--radius); transition: background-color 180ms, color 180ms; }
  .segmented button.sel { background: var(--accent); color: var(--on-accent); }


  /* Alerts, like ha-alert */
  .alert {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    font-size: var(--ha-font-size-m, 14px);
    line-height: 20px;
    background: color-mix(in srgb, var(--alert-color) 12%, transparent);
    --mdc-icon-size: 22px;
  }
  .alert ha-icon { color: var(--alert-color); flex: none; }
  .alert.info { --alert-color: var(--info-color, #039be5); }
  .alert.warning { --alert-color: var(--warning-color, #ffa600); }
  .alert.error { --alert-color: var(--error-color, #db4437); }
  .alert.success { --alert-color: var(--success-color, #43a047); }

  /* Badges, like the dashboard badges */
  .badges { display: flex; flex-wrap: wrap; gap: 8px; }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px 0 8px;
    box-sizing: border-box;
    border-radius: 16px;
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
    font-size: 12px;
    font-weight: 500;
    line-height: 16px;
    white-space: nowrap;
    cursor: pointer;
    --mdc-icon-size: 18px;
  }
  .badge:hover { background: color-mix(in srgb, var(--primary-text-color) 5%, transparent); }
  .badge ha-icon { color: var(--badge-color, var(--secondary-text-color)); }
  .badge .muted { color: var(--secondary-text-color); font-weight: 400; }
  .badge.no-icon { padding-inline-start: 12px; }
  .badge .part { margin-inline-start: 4px; }

  .empty {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: var(--ha-font-size-m, 14px);
    color: var(--secondary-text-color);
    --mdc-icon-size: 22px;
  }
  .placeholder { padding: 16px; display: flex; align-items: center; gap: 12px; color: var(--secondary-text-color); }

  /* Induction hob */
  .hob { display: block; width: 100%; max-width: 340px; margin: 0 auto; }
  .hob .glass { fill: color-mix(in srgb, var(--primary-text-color) 5%, transparent); stroke: color-mix(in srgb, var(--primary-text-color) 10%, transparent); stroke-width: 1; }
  .zone { cursor: pointer; outline: none; }
  .zone .shape {
    fill: var(--accent);
    fill-opacity: 0;
    stroke: color-mix(in srgb, var(--primary-text-color) 26%, transparent);
    stroke-width: 2;
    transition: fill-opacity 400ms, stroke 300ms;
  }
  .zone:hover .shape { stroke: color-mix(in srgb, var(--primary-text-color) 50%, transparent); }
  .zone:focus-visible .shape { stroke: var(--accent); stroke-width: 3; }
  .zone.active .shape { stroke: var(--accent); }
  .zone.residual .shape { fill: var(--amber-color, #ffc107); fill-opacity: 0.16; stroke: var(--amber-color, #ffc107); stroke-dasharray: 6 5; }
  .zone.unselectable { pointer-events: none; }
  /* On the baseline, moved down by half the cap height of Roboto (dy 0.355em): capitals and digits sit in the middle */
  .zone text { text-anchor: middle; font-family: inherit; pointer-events: none; }
  .zone .lvl { font-size: 30px; font-weight: 500; }
  .zone .lvl.small { font-size: 14px; }
  .zone .tmr { font-size: 12px; font-weight: 500; font-variant-numeric: tabular-nums; }
  .zone.residual .lvl { fill: var(--amber-color, #ffc107); }
  .hob-off { text-align: center; font-size: 12px; color: var(--secondary-text-color); margin-top: -4px; }

  /* Dialog: bottom sheet on mobile, centered on desktop */
  dialog {
    width: min(520px, calc(100vw - 32px));
    max-height: min(80vh, 720px);
    padding: 0;
    border: none;
    border-radius: var(--ha-dialog-border-radius, 28px);
    background: var(--ha-dialog-surface-background, var(--mdc-theme-surface, var(--card-background-color, #fff)));
    color: var(--primary-text-color);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.28);
    font-family: var(--ha-font-family-body, Roboto, Noto, sans-serif);
    overflow: hidden;
  }
  dialog[open] { display: flex; flex-direction: column; animation: dialog-in 220ms cubic-bezier(0.2, 0, 0, 1); }
  dialog::backdrop { background: rgba(0, 0, 0, 0.32); }
  @keyframes dialog-in { from { opacity: 0; transform: scale(0.96); } }
  @media (max-width: 600px) {
    dialog {
      width: 100vw;
      max-width: 100vw;
      margin: auto 0 0;
      border-radius: 28px 28px 0 0;
      max-height: 88vh;
    }
    @keyframes dialog-in { from { transform: translateY(40px); opacity: 0; } }
  }
  .sheet-head { display: flex; align-items: center; gap: 8px; padding: 16px 12px 8px 24px; }
  .sheet-title { flex: 1; font-size: 22px; line-height: 28px; font-weight: 400; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .sheet-sub { padding: 0 24px 8px; margin-top: -6px; font-size: 14px; color: var(--secondary-text-color); }
  .search-wrap { padding: 4px 16px 8px; }
  .search {
    width: 100%;
    box-sizing: border-box;
    height: 44px;
    padding: 0 16px 0 44px;
    border: none;
    border-radius: 22px;
    background: var(--control) no-repeat 14px center / 20px;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 15px;
    outline: none;
  }
  .search:focus { box-shadow: inset 0 0 0 2px var(--accent); }
  .search-icon { position: absolute; margin: 12px 0 0 14px; color: var(--secondary-text-color); --mdc-icon-size: 20px; pointer-events: none; }
  .sheet-dynamic { overflow-y: auto; padding-bottom: 12px; overscroll-behavior: contain; }
  .subheader { padding: 16px 24px 6px; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--secondary-text-color); }
  .item {
    display: flex;
    align-items: center;
    gap: 16px;
    width: 100%;
    min-height: 48px;
    padding: 4px 24px;
    box-sizing: border-box;
    text-align: left;
    font-size: 16px;
    line-height: 24px;
    --mdc-icon-size: 22px;
  }
  .item:hover { background: color-mix(in srgb, var(--primary-text-color) 6%, transparent); }
  .item > ha-icon:first-child { color: var(--secondary-text-color); flex: none; }
  .item span { flex: 1; min-width: 0; }
  .item.selected { color: var(--accent); font-weight: 500; }
  .item.selected > ha-icon { color: var(--accent); }
  .nothing { padding: 24px; text-align: center; color: var(--secondary-text-color); }
  .sheet-body { display: flex; flex-direction: column; gap: 16px; padding: 8px 24px 24px; }
  .zone-hero { display: flex; align-items: baseline; gap: 12px; }
  .zone-hero .big { justify-content: flex-start; }
  .zone-hero .muted { color: var(--secondary-text-color); font-size: 14px; }
  .section-label { font-size: 14px; font-weight: 500; color: var(--secondary-text-color); margin-bottom: -8px; }
  /* Hood speeds: off and one button for each speed */
  .speeds { display: grid; grid-template-columns: repeat(var(--count, 4), 1fr); gap: 8px; }
  .speeds button { height: 48px; border-radius: var(--radius); background: var(--control); font-size: 18px; font-weight: 500; font-variant-numeric: tabular-nums; transition: background-color 180ms, color 180ms; --mdc-icon-size: 22px; }
  .speeds button:hover:not(.sel) { background: var(--control-hover); }
  .speeds button.sel { background: var(--accent); color: var(--on-accent); }
  /* Hood lights: the round button turns the light on and off, in the color of lights that are on */
  .light-btn { flex: none; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--secondary-text-color); background: var(--control); transition: background-color 180ms, color 180ms; --mdc-icon-size: 20px; --light-color: var(--state-light-active-color, var(--amber-color, #ffc107)); }
  .light-btn:hover { background: var(--control-hover); }
  .light-btn.on { color: var(--light-color); background: color-mix(in srgb, var(--light-color) 20%, transparent); }
  .light-btn.on:hover { background: color-mix(in srgb, var(--light-color) 35%, transparent); }
  .levels { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
  .levels button { height: 40px; border-radius: 10px; background: var(--control); font-size: 15px; font-weight: 500; font-variant-numeric: tabular-nums; transition: background-color 150ms, color 150ms; }
  .levels button:hover:not(.sel) { background: var(--control-hover); }
  .levels button.sel { background: var(--accent); color: var(--on-accent); }
  .note { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }

  /* Consumption sheet, with the type scale and colors of Home Assistant */
  .usage-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 8px; }
  .usage-tile {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 12px 16px;
    border-radius: var(--radius);
    background: var(--control);
    text-align: start;
    transition: background-color 180ms;
  }
  .usage-tile:hover:not(.sel) { background: var(--control-hover); }
  .usage-tile.sel { background: color-mix(in srgb, var(--metric) 20%, transparent); }
  .ut-head { display: flex; align-items: center; gap: 8px; font-size: var(--ha-font-size-m, 14px); line-height: 20px; font-weight: var(--ha-font-weight-medium, 500); }
  .ut-head ha-icon { color: var(--metric); --mdc-icon-size: 20px; }
  .ut-value { margin-top: 4px; font-size: var(--ha-font-size-3xl, 28px); line-height: 36px; font-weight: var(--ha-font-weight-normal, 400); font-variant-numeric: tabular-nums; }
  .ut-value .unit { margin-inline-start: 4px; font-size: var(--ha-font-size-l, 16px); color: var(--secondary-text-color); }
  .ut-sub { font-size: var(--ha-font-size-s, 12px); line-height: 16px; color: var(--secondary-text-color); }
  .chart { position: relative; display: flex; gap: 8px; height: 168px; }
  /* Baseline above the month labels, like the axis of the Home Assistant charts */
  .chart::after { content: ""; position: absolute; inset: auto 0 24px; border-top: 1px solid var(--divider-color); }
  .chart .col { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .chart .bar-area { flex: 1; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; }
  .chart .bar {
    box-sizing: border-box;
    width: 100%;
    max-width: 40px;
    border: 1.5px solid var(--metric);
    border-bottom: none;
    border-radius: 4px 4px 0 0;
    background: color-mix(in srgb, var(--metric) 50%, transparent);
    transition: height 300ms;
  }
  .chart .col.current .bar { background: var(--metric); }
  .chart .bar.empty { height: 0 !important; border: none; }
  .chart.loading .bar { height: 30% !important; border: none; background: var(--control); }
  .chart .v, .chart .m { font-size: var(--ha-font-size-s, 12px); line-height: 16px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .chart .col.current .v, .chart .col.current .m { color: var(--primary-text-color); font-weight: var(--ha-font-weight-medium, 500); }
  /* Rows like the entity rows of an entities card */
  .usage-rows { display: flex; flex-direction: column; }
  .usage-rows .row { min-height: 40px; }
  .usage-rows .row-label { gap: 16px; font-size: var(--ha-font-size-m, 14px); }
  .usage-rows .row-label ha-icon { color: var(--state-icon-color, #44739e); --mdc-icon-size: 24px; margin: 0 8px; }
  .usage-rows .row-text { display: flex; flex-direction: column; min-width: 0; }
  .usage-rows .row-text span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .usage-rows .secondary { font-size: var(--ha-font-size-s, 12px); line-height: 16px; color: var(--secondary-text-color); }
  .row-value { font-size: var(--ha-font-size-m, 14px); font-weight: var(--ha-font-weight-normal, 400); font-variant-numeric: tabular-nums; white-space: nowrap; }

  @container (max-width: 300px) {
    .options { grid-template-columns: 1fr; }
    .stepper, .segmented { width: 140px; min-width: 140px; }
    .row.timer .row-label { flex: none; }
    .row.timer .row-label span, .row.timer .unit { display: none; }
    .row.timer .stepper { flex: 1 1 auto; width: auto; min-width: 0; max-width: 164px; margin-inline-start: auto; }
  }
`;

// ---------------------------------------------------------------------------
// Base card
// ---------------------------------------------------------------------------

class HomeConnectCard extends HTMLElement {
  static kind = "washer";

  constructor() {
    super();
    this._pending = {};
    this._timers = {};
    this._sheet = null;
    this._query = "";
    this._lastHtml = "";
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>${STYLES}</style>
      <ha-card><div class="card"></div></ha-card>
      <dialog><div class="sheet-static"></div><div class="sheet-dynamic"></div></dialog>`;
    this._cardEl = root.querySelector(".card");
    this._dialog = root.querySelector("dialog");
    this._sheetStatic = root.querySelector(".sheet-static");
    this._sheetDynamic = root.querySelector(".sheet-dynamic");

    root.addEventListener("click", (ev) => this._onClick(ev));
    root.addEventListener("keydown", (ev) => {
      if ((ev.key === "Enter" || ev.key === " ") && ev.target.getAttribute?.("role") === "button") {
        ev.preventDefault();
        this._onClick(ev);
      }
    });
    root.addEventListener("input", (ev) => {
      if (ev.target.classList?.contains("search")) {
        this._query = ev.target.value;
        this._renderSheet();
      }
    });
    this._dialog.addEventListener("click", (ev) => {
      if (ev.target === this._dialog) this._dialog.close();
    });
    this._dialog.addEventListener("close", () => {
      this._sheet = null;
    });
  }

  get kind() {
    return this.constructor.kind;
  }

  get meta() {
    return KINDS[this.kind];
  }

  // --- Lovelace card API ---------------------------------------------------

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._config = { ...config };
    this._entityCache = null;
    this.style.setProperty("--accent", colorVar(this._config.color || this.meta.color));
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return this._config?.hide_hero ? 5 : 9;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  static getConfigElement() {
    const editor = document.createElement("homeconnect-card-editor");
    editor.kind = this.kind;
    return editor;
  }

  static getStubConfig(hass) {
    const device = findDevices(hass, KINDS[this.kind].models)[0];
    return { device_id: device?.id ?? "" };
  }

  // --- Strings ---------------------------------------------------------------

  get _lang() {
    return cardLang(this._hass?.locale?.language || this._hass?.language);
  }

  _t(path, vars) {
    const pick = (lang) => path.split(".").reduce((obj, key) => obj?.[key], STRINGS[lang]);
    const text = pick(this._lang) ?? pick("en") ?? path;
    return vars ? text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "") : text;
  }

  _num(value, maxDigits = 1) {
    return new Intl.NumberFormat(this._hass?.locale?.language || "it", {
      maximumFractionDigits: maxDigits,
    }).format(value);
  }

  // The time format chosen in the Home Assistant profile: 12 or 24 hours, or the one of the
  // language or of the system
  _hourCycle() {
    const format = this._hass?.locale?.time_format;
    if (format === "12") return "h12";
    if (format === "24") return "h23";
    const language = format === "system" ? undefined : this._hass?.locale?.language || "en";
    return new Intl.DateTimeFormat(language, { hour: "numeric" }).resolvedOptions().hour12 ? "h12" : "h23";
  }

  _clock(secondsFromNow, base = Date.now()) {
    const hourCycle = this._hourCycle();
    // Same as Home Assistant: 9:40 PM with AM/PM, 09:40 without
    return new Intl.DateTimeFormat(this._hass?.locale?.language || "en", {
      hour: hourCycle === "h12" ? "numeric" : "2-digit",
      minute: "2-digit",
      hourCycle,
    }).format(new Date(base + secondsFromNow * 1000));
  }

  _fmtState(stateObj, state) {
    if (!stateObj) return "";
    if (this._hass.formatEntityState) return this._hass.formatEntityState(stateObj, state);
    const value = state ?? stateObj.state;
    const unit = stateObj.attributes.unit_of_measurement;
    return unit ? `${value} ${unit}` : value;
  }

  _programLabel(key) {
    if (!key) return "";
    const info = programInfo(key);
    if (info.group === "favorite") return info.name ?? this._t("favorite", { n: info.n });
    if (info.group === "microwave") {
      const watt = info.id.match(/^(\d+)watt$/)?.[1];
      if (watt) return this._t("microwave_power", { w: watt });
      if (info.id === "max") return this._t("microwave_max");
    }
    const labels = PROGRAM_LABELS[this._lang];
    // A brand can name a program its own way (neff:intensivpower)
    const brand = this._hass.devices?.[this._config.device_id]?.manufacturer?.toLowerCase();
    // A dryer program can have another name than the washer one with the same id (dryer:mix)
    const appliance = key.match(/^laundrycare_(dryer)_program_/)?.[1];
    const own =
      (brand && labels[`${brand}:${info.id}`]) ||
      (appliance && labels[`${appliance}:${info.id}`]) ||
      labels[`${info.group}:${info.id}`] ||
      labels[info.id];
    if (own) return own;
    // Newer versions of the integration translate many more programs
    const stateObj = this.st("select_program") || this.st("sensor_active_program");
    const translated = stateObj ? this._fmtState(stateObj, key) : key;
    if (translated && translated !== key) return translated;
    return PROGRAM_LABELS.en[`${info.group}:${info.id}`] || PROGRAM_LABELS.en[info.id] || humanize(info.id);
  }

  _entityName(stateObj) {
    const name = stateObj.attributes.friendly_name || stateObj.entity_id;
    const device = this._deviceName();
    return device && name.startsWith(device) ? name.slice(device.length).trim() : name;
  }

  _deviceName() {
    const device = this._hass.devices?.[this._config.device_id];
    return device?.name_by_user || device?.name || "";
  }

  // --- Entities --------------------------------------------------------------

  _entities() {
    const hass = this._hass;
    const id = this._config.device_id;
    if (this._entityCache?.registry === hass.entities && this._entityCache.id === id) return this._entityCache;
    const found = {};
    const zones = {};
    for (const entry of Object.values(hass.entities || {})) {
      if (entry.device_id !== id || entry.platform !== DOMAIN || !entry.translation_key) continue;
      const stateObj = hass.states[entry.entity_id];
      // "restored" entities are still in the registry but no longer provided by the integration
      const stale = !stateObj || stateObj.attributes?.restored === true;
      // Some versions have two entities for one key: keep them all and pick when reading
      (found[entry.translation_key] ||= []).push({ id: entry.entity_id, stale, category: entry.entity_category ?? null });
      const zonePart = hobZonePart(entry, stateObj);
      if (zonePart) {
        const zone = (zones[zonePart.zone] ||= {});
        const before = zone[zonePart.part];
        if (!before || (before.stale && !stale)) zone[zonePart.part] = { id: entry.entity_id, stale };
      }
    }
    // After a migration the old key can still be there as a stale entity, next to the renamed one
    for (const [key, aliases] of Object.entries(KEY_ALIASES)) {
      const candidates = [key, ...aliases].flatMap((name) => found[name] || []);
      if (candidates.length) found[key] = candidates;
    }
    for (const candidates of Object.values(found)) candidates.sort((a, b) => a.stale - b.stale);
    this._entityCache = { registry: hass.entities, id, found, zones };
    return this._entityCache;
  }

  // The first candidate that has a state, else the first one
  eid(key) {
    const candidates = this._found[key];
    if (!candidates) return undefined;
    const usable = candidates.find((c) => !c.stale && !UNAVAILABLE.has(this._hass.states[c.id]?.state));
    return (usable || candidates[0]).id;
  }

  st(key) {
    const id = this.eid(key);
    return id ? this._hass.states[id] : undefined;
  }

  val(key) {
    return this.st(key)?.state;
  }

  ok(key) {
    const stateObj = this.st(key);
    return !!stateObj && !UNAVAILABLE.has(stateObj.state);
  }

  numVal(key) {
    if (!this.ok(key)) return null;
    const value = Number(this.val(key));
    return Number.isFinite(value) ? value : null;
  }

  on(key) {
    const on = this.val(key) === "on";
    if (on) this._shown?.add(key);
    return on;
  }

  // The fork marks what the appliance won't let change right now as readonly, like an option
  // the program fixes or the power of some washers, and refuses to write it
  locked(key) {
    return this.st(key)?.attributes?.readonly === true;
  }

  _pendingVal(entityId) {
    const pending = this._pending[entityId];
    if (!pending) return undefined;
    const stateObj = this._hass.states[entityId];
    const reached = stateObj && (pending.number ? Number(stateObj.state) === pending.value : stateObj.state === pending.value);
    if (reached || Date.now() - pending.time > 8000) {
      delete this._pending[entityId];
      return undefined;
    }
    return pending.value;
  }

  // --- Overall state ---------------------------------------------------------

  _derive() {
    const offline = this.val("connection") === "off";
    const rawOp = this.ok("sensor_operation_state") ? this.val("sensor_operation_state") : null;
    const op = rawOp ? (OP_BY_LOWER[rawOp.toLowerCase()] ?? rawOp) : null;
    const running = RUNNING.has(op);
    let off = offline;
    if (!off && !running) {
      const power = this.st("switch_power_state");
      const powerState = ["select_power_state", "sensor_power_state"]
        .map((key) => this.st(key))
        .find((stateObj) => stateObj && !UNAVAILABLE.has(stateObj.state));
      if (power && !UNAVAILABLE.has(power.state)) off = power.state === "off";
      else if (powerState) {
        off = ["off", "mainsoff", "standby"].includes(String(powerState.state).toLowerCase()) && (!op || op === "Inactive");
      }
    }
    const active = this.ok("sensor_active_program") ? this.val("sensor_active_program") : null;
    const selectEid = this.eid("select_program");
    const selected = selectEid
      ? (this._pendingVal(selectEid) ?? (this.ok("select_program") ? this.val("select_program") : null))
      : null;
    // Only the "Remote start allowed" entity says that remote start is off
    const remoteStart = this.st("binary_remote_start_allowed");
    const remoteStartBlocked = remoteStart?.state === "off";
    const remoteControlOff = this.val("binary_sensor_remote_control_active") === "off";
    // An oven with a function knob turns on only when a program starts: until then its power
    // switch says off and is read-only, also with the knob on Remote Control. Remote start
    // tells that position from 0, remote control is on in both. The fork starts a program as
    // soon as it's selected there, so what belongs to a program stays locked until it runs.
    const pickStarts =
      this.kind === "oven" && off && !offline && !remoteControlOff && remoteStart?.state === "on" && this.locked("switch_power_state");
    if (pickStarts) off = false;
    // Start can also be unavailable for other reasons, such as an open door, so that gets its
    // own hint. The fork also keeps Start unavailable until a program is selected.
    const startUnavailable = !off && !running && !!selected && this.val("button_start_program") === "unavailable";
    // Off, a card shows only the Turn on button. With show_when_off it keeps its layout, but
    // locked: the appliance takes no settings while it's off. The hood's controls work anyway.
    const showOff = off && !offline && !!this._config.show_when_off && this.kind !== "hood";
    return {
      offline,
      off,
      collapsed: off && !showOff,
      op,
      running,
      program: running ? active || selected : selected || active,
      remoteStartBlocked,
      startUnavailable,
      remoteControlOff,
      pickStarts,
      blocked: remoteControlOff || showOff || pickStarts,
      localControl: this.on("binary_sensor_local_control_active"),
    };
  }

  // --- Render ----------------------------------------------------------------

  _render() {
    if (!this._hass || !this._config) return;
    const entities = this._entities();
    this._found = entities.found;
    this._zoneEntities = entities.zones;
    // Set while the card shows something that counts down by itself
    this._ticking = false;
    const html = this._template();
    if (html !== this._lastHtml) {
      morph(this._cardEl, html);
      this._lastHtml = html;
    }
    if (this._sheet) this._renderSheet();
    this._syncTick();
  }

  // A countdown moves every second, also when no state changes
  _syncTick() {
    const wanted = this._ticking && this.isConnected;
    if (wanted && !this._tick) this._tick = setInterval(() => this._render(), 1000);
    else if (!wanted && this._tick) {
      clearInterval(this._tick);
      this._tick = null;
    }
  }

  connectedCallback() {
    this._syncTick();
  }

  disconnectedCallback() {
    this._syncTick();
  }

  _template() {
    if (!this._config.device_id) return this._placeholder(this._t("no_device"));
    if (!Object.keys(this._found).length) return this._placeholder(this._t("device_missing"));
    const d = this._derive();
    this._d = d;
    const parts = [this._header(d), this._allAlerts(d)];
    parts.push(d.collapsed ? this._offBody(d) : this._body(d));
    const badges = [...this._badges(d), ...this._extraBadges(d)].filter(Boolean);
    if (badges.length) parts.push(`<div class="badges">${badges.join("")}</div>`);
    return parts.filter(Boolean).join("");
  }

  _placeholder(text) {
    return `<div class="placeholder"><ha-icon icon="${this.meta.icon}"></ha-icon><span>${esc(text)}</span></div>`;
  }

  _statusText(d) {
    if (d.offline) return this._t("offline");
    if (d.off) return this._t("off");
    const parts = [];
    if (d.op) parts.push(this._t(`op.${d.op}`));
    if (d.program && (d.running || d.op === "Ready" || d.op === "Finished")) parts.push(this._programLabel(d.program));
    else if (d.programHint) parts.push(d.programHint);
    return parts.join(" · ");
  }

  _header(d) {
    const color = d.offline || d.off ? "var(--inactive)" : "var(--accent)";
    const infoKey = this.eid("sensor_operation_state") ? "sensor_operation_state" : "switch_power_state";
    const power = d.offline ? null : this._power();
    const powerBtn = power
      ? `<button class="icon-btn ${power.on ? "on" : ""}" data-action="power-toggle"${power.locked ? " disabled" : ""}
           title="${esc(this._t("power"))}" aria-label="${esc(this._t("power"))}" aria-pressed="${power.on}">
           <ha-icon icon="mdi:power"></ha-icon></button>`
      : "";
    // The device page is in the settings, which only administrators can open
    const settingsBtn =
      this._config.hide_settings || this._hass.user?.is_admin === false
        ? ""
        : `<button class="icon-btn" data-action="device" title="${esc(this._t("settings"))}" aria-label="${esc(this._t("settings"))}">
          <ha-icon icon="mdi:dots-vertical"></ha-icon>
        </button>`;
    return `
      <div class="header">
        <div class="tile-icon" style="--tile-color:${color}" data-action="more-info" data-key="${infoKey}" role="button" tabindex="0">
          <ha-icon icon="${esc(this._config.icon || this.meta.icon)}"></ha-icon>
        </div>
        <div class="tile-info" data-action="more-info" data-key="${infoKey}">
          <div class="name">${esc(this._config.name || this._deviceName())}</div>
          <div class="secondary">${esc(this._statusText(d))}</div>
        </div>
        ${powerBtn}
        ${settingsBtn}
      </div>`;
  }

  // The power control: a switch on appliances with two power states, a select on those
  // with more, like On, Standby and MainsOff. Both versions of the integration do the same.
  _power() {
    const toggle = this.st("switch_power_state");
    if (toggle && !UNAVAILABLE.has(toggle.state)) {
      const on = (this._pendingVal(toggle.entity_id) ?? toggle.state) === "on";
      return { kind: "switch", id: toggle.entity_id, on, locked: this.locked("switch_power_state") };
    }
    const select = this.st("select_power_state");
    if (!select || UNAVAILABLE.has(select.state)) return null;
    const options = select.attributes.options || [];
    const option = (name) => options.find((o) => String(o).toLowerCase() === name);
    // Off or MainsOff, like the power switch: an appliance can list Standby among the
    // options but refuse it, as a Bosch WAV28E41 washer does (#3). Ovens turn off with
    // Standby, and can refuse the Off they list (#19)
    const onOption = option("on");
    const offStates = this.kind === "oven" ? ["standby", "off", "mainsoff"] : ["off", "mainsoff", "standby"];
    const offOption = offStates.map((name) => option(name)).find(Boolean);
    if (!onOption || !offOption) return null;
    const state = this._pendingVal(select.entity_id) ?? select.state;
    const on = String(state).toLowerCase() === "on";
    return { kind: "select", id: select.entity_id, on, onOption, offOption, locked: this.locked("select_power_state") };
  }

  _setPower(on) {
    const power = this._power();
    if (!power || power.locked) return;
    const value = power.kind === "switch" ? (on ? "on" : "off") : on ? power.onOption : power.offOption;
    this._pending[power.id] = { value, time: Date.now() };
    this._render();
    if (power.kind === "switch") this._call("switch", on ? "turn_on" : "turn_off", { entity_id: power.id });
    else this._call("select", "select_option", { entity_id: power.id, option: value });
  }

  _offBody(d) {
    if (d.offline) {
      return `<div class="empty"><ha-icon icon="mdi:lan-disconnect"></ha-icon><span>${esc(this._t("offline_hint"))}</span></div>`;
    }
    return this._powerOn();
  }

  _powerOn() {
    const power = this._power();
    if (!power) return "";
    return `
      <div class="actions">
        <button class="ctrl tonal" data-action="power-on"${power.locked ? " disabled" : ""}><ha-icon icon="mdi:power"></ha-icon><span>${esc(this._t("power_on"))}</span></button>
      </div>`;
  }

  _body(d) {
    const hero = this._config.hide_hero ? this._compactHero(d) : this._hero(d);
    return [hero, `<div class="controls">${this._controls(d)}</div>`].join("");
  }

  _hero() {
    return "";
  }

  _compactHero() {
    return "";
  }

  _controls() {
    return "";
  }

  _alerts() {
    return "";
  }

  _badges() {
    return [];
  }

  // Alerts shared by a group of cards, after their own
  _extraAlerts() {
    return "";
  }

  // Badges shared by a group of cards, after their own
  _extraBadges() {
    return [];
  }

  // The card's own alerts, then the problem of the Problem sensor when none of them says it.
  // The sensor also counts the problems whose own entity is disabled, as most are
  _allAlerts(d) {
    const shown = (this._shown = new Set());
    const alerts = this._alerts(d) + this._extraAlerts(d);
    this._shown = null;
    const problem = this.st("sensor_problem");
    if (!problem || UNAVAILABLE.has(problem.state) || problem.state === "ok" || shown.has(`binary_sensor_${problem.state}`)) {
      return alerts;
    }
    return alerts + this._alert("warning", "mdi:alert-outline", this._fmtState(problem));
  }

  // Stopping a program can't be undone: the first tap arms the button, a second one within
  // three seconds stops. Too quick a second tap is a double click and doesn't count.
  _stopConfirmed() {
    if (!this._config.confirm_stop) return true;
    const since = this._stopArmed ? Date.now() - this._stopArmed : null;
    if (since !== null && since < 400) return false;
    clearTimeout(this._timers.stop);
    const confirmed = since !== null && since < 3000;
    this._stopArmed = confirmed ? null : Date.now();
    if (!confirmed) {
      this._timers.stop = setTimeout(() => {
        this._stopArmed = null;
        this._render();
      }, 3000);
    }
    this._render();
    return confirmed;
  }

  // --- Building blocks -------------------------------------------------------

  // One row for each light: the icon turns it on and off, the stepper sets the brightness
  // from off to 100 % in steps of 10 %
  _lightRows(keys = ["light_cooking_lighting", "light_cooking_ambient_lighting"]) {
    return keys
      .map((key) => {
        const stateObj = this.st(key);
        if (!stateObj || UNAVAILABLE.has(stateObj.state)) return "";
        const on = (this._pendingVal(stateObj.entity_id) ?? stateObj.state) === "on";
        const meta = OPTION_META[key];
        const label = meta[this._lang] || meta.en;
        const toggle = `<button class="light-btn ${on ? "on" : ""}" data-action="toggle" data-key="${esc(key)}" aria-pressed="${on}"
          title="${esc(label)}" aria-label="${esc(label)}"><ha-icon icon="${esc(meta.icon)}"></ha-icon></button>`;
        let stepper = "";
        if ((stateObj.attributes.supported_color_modes || []).some((mode) => mode !== "onoff")) {
          const pending = on ? this._pendingBrightness(stateObj) : undefined;
          const pct = on ? (pending ?? this._brightness(stateObj, true)) : 0;
          stepper = `
            <div class="stepper ${pending !== undefined ? "pending" : ""}">
              <button data-action="brightness" data-key="${esc(key)}" data-delta="-10" ${pct <= 0 ? "disabled" : ""} aria-label="-">
                <ha-icon icon="mdi:minus"></ha-icon></button>
              <span class="num">${esc(pct > 0 ? `${pct} %` : this._t("hood.light_off"))}</span>
              <button data-action="brightness" data-key="${esc(key)}" data-delta="10" ${pct >= 100 ? "disabled" : ""} aria-label="+">
                <ha-icon icon="mdi:plus"></ha-icon></button>
            </div>`;
        }
        return `<div class="row"><div class="row-label">${toggle}<span>${esc(label)}</span></div>${stepper}</div>`;
      })
      .join("");
  }

  _brightness(stateObj, on) {
    return on ? Math.round((Number(stateObj.attributes.brightness) || 255) / 2.55) : 0;
  }

  // The brightness being set, until the light reports it
  _pendingBrightness(stateObj) {
    const key = `${stateObj.entity_id}#brightness`;
    const pending = this._pendingVal(key);
    if (pending !== undefined && stateObj.state === "on" && Math.abs(this._brightness(stateObj, true) - pending) <= 1) {
      delete this._pending[key];
      return undefined;
    }
    return pending;
  }

  // Steps add up and the value is sent after a short pause, like the other steppers
  _stepBrightness(key, delta) {
    const stateObj = this.st(key);
    if (!stateObj) return;
    const pendingKey = `${stateObj.entity_id}#brightness`;
    const on = (this._pendingVal(stateObj.entity_id) ?? stateObj.state) === "on";
    const current = on ? (this._pendingBrightness(stateObj) ?? this._brightness(stateObj, true)) : 0;
    // From off the first step turns the light on, below 10 % it turns it off
    const next = clamp(Math.round((current + delta) / 10) * 10, 0, 100);
    if (next === current) return;
    this._pending[pendingKey] = { value: next, time: Date.now() };
    this._pending[stateObj.entity_id] = { value: next > 0 ? "on" : "off", time: Date.now() };
    this._render();
    clearTimeout(this._timers[pendingKey]);
    this._timers[pendingKey] = setTimeout(() => {
      if (this._pending[pendingKey]?.value !== next) return;
      this._pending[pendingKey].time = Date.now();
      if (next === 0) this._call("light", "turn_off", { entity_id: stateObj.entity_id });
      else this._call("light", "turn_on", { entity_id: stateObj.entity_id, brightness_pct: next });
    }, 900);
  }

  _alert(type, icon, text) {
    return `<div class="alert ${type}" role="status"><ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(text)}</span></div>`;
  }

  _badge(icon, text, { key, entity, color, label, action: onTap, parts = [] } = {}) {
    const target = entity || (key ? this.eid(key) : undefined);
    let action = target ? `data-action="more-info" data-entity="${esc(target)}" role="button" tabindex="0"` : "";
    if (onTap) action = `data-action="${esc(onTap)}" role="button" tabindex="0"`;
    return `
      <div class="badge ${icon ? "" : "no-icon"}" ${action} style="${color ? `--badge-color:${esc(color)}` : ""}">
        ${icon ? `<ha-icon icon="${esc(icon)}"></ha-icon>` : ""}
        ${label ? `<span class="muted">${esc(label)}</span>` : ""}
        ${text != null ? `<span>${esc(text)}</span>` : ""}
        ${parts
          .map((part) => `<ha-icon class="part" icon="${esc(part.icon)}" style="--badge-color:${esc(part.color)}"></ha-icon><span>${esc(part.text)}</span>`)
          .join("")}
      </div>`;
  }

  _programTitle() {
    return this._t("program");
  }

  _programSelect(d) {
    if (!this.eid("select_program") || d.running) return "";
    // "unknown" only means that no program is selected yet
    const disabled = this.val("select_program") === "unavailable" || (d.blocked && !d.pickStarts);
    // programHint: a card can name a program the integration doesn't know
    const label = d.program ? this._programLabel(d.program) : d.programHint || this._t("choose_program");
    return `
      <button class="select" data-action="open-programs" ${disabled ? "disabled" : ""}>
        <ha-icon icon="${d.program ? GROUP_ICONS[programInfo(d.program).group] || this.meta.programIcon : this.meta.programIcon}"></ha-icon>
        <span class="sel-text">
          <span class="lbl">${esc(this._programTitle())}</span>
          <span class="val">${esc(label)}</span>
        </span>
        <ha-icon class="chev" icon="mdi:chevron-down"></ha-icon>
      </button>`;
  }

  _optionKeys() {
    return Object.entries(this._found)
      .filter(
        ([key, candidates]) =>
          key.startsWith("switch_") && (!candidates[0].category || OPTION_CONFIG_ALLOW.has(key)) && !OPTION_EXCLUDE.has(key),
      )
      // Extra dry is a setting: show it only on dishwashers without the Extra dry option
      .filter(([key]) => key !== "switch_extra_dry" || !this._found.switch_extra_dry_option)
      .map(([key]) => key);
  }

  // An option that stays a switch while a program runs
  _liveOption(key) {
    return !!OPTION_META[key]?.live;
  }

  // `first`: buttons a card adds before the option switches, already rendered
  _options(d, keys = this._optionKeys(), first = []) {
    const items = keys
      .filter((key) => this.ok(key))
      .map((key) => {
        const stateObj = this.st(key);
        const meta = OPTION_META[key] || {};
        const on = (this._pendingVal(stateObj.entity_id) ?? stateObj.state) === "on";
        const label = meta[this._lang] || this._entityName(stateObj);
        const icon = meta.icon || stateObj.attributes.icon || "mdi:tune-variant";
        const disabled = (d.running && !this._liveOption(key)) || (d.blocked && !(d.pickStarts && meta.live)) || this.locked(key);
        return `
          <button class="ctrl opt ${on ? "active" : ""}" data-action="toggle" data-key="${esc(key)}" aria-pressed="${on}" ${disabled ? "disabled" : ""}>
            <ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(label)}</span>
          </button>`;
      });
    items.unshift(...first.filter(Boolean));
    return items.length ? `<div class="options">${items.join("")}</div>` : "";
  }

  _stepper(key, { label, icon, step, format, min, max, disabled = false }) {
    const stateObj = this.st(key);
    if (!stateObj || UNAVAILABLE.has(stateObj.state)) return "";
    const attrs = stateObj.attributes;
    const pending = this._pendingVal(stateObj.entity_id);
    const value = pending ?? Number(stateObj.state);
    const lo = min ?? attrs.min ?? 0;
    const hi = max ?? attrs.max ?? 100;
    const off = disabled || this._d.blocked || this.locked(key);
    // The step can depend on the value and the direction, as for the microwave times
    const sized = typeof step === "function";
    return this._stepperRow({
      label,
      icon: icon || attrs.icon || "mdi:numeric",
      text: format(value),
      pending: pending !== undefined,
      action: "step",
      key,
      step: sized ? step(value, 1) : step,
      down: sized ? step(value, -1) : step,
      minus: off || value <= lo,
      plus: off || value >= hi,
    });
  }

  _stepperRow({ label, icon, text, pending, action, key, step, down, minus, plus }) {
    return `
      <div class="row">
        <div class="row-label"><ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(label)}</span></div>
        <div class="stepper ${pending ? "pending" : ""}">
          <button data-action="${action}" data-key="${esc(key)}" data-delta="${-(down ?? step)}" ${minus ? "disabled" : ""} aria-label="-">
            <ha-icon icon="mdi:minus"></ha-icon></button>
          <span class="num">${esc(text)}</span>
          <button data-action="${action}" data-key="${esc(key)}" data-delta="${step}" ${plus ? "disabled" : ""} aria-label="+">
            <ha-icon icon="mdi:plus"></ha-icon></button>
        </div>
      </div>`;
  }

  // The kitchen timer of ovens and hobs, a number of seconds the appliance counts down. The
  // versions of the integration name it after the oven cavity or after the common setting.
  _kitchenTimer() {
    const key = ["number_setting_alarm_clock_groupe", "number_setting_alarm_clock"].find((k) => this.ok(k));
    if (!key) return null;
    const stateObj = this.st(key);
    const factor = UNIT_SECONDS[stateObj.attributes.unit_of_measurement] ?? 1;
    const pending = this._pendingVal(stateObj.entity_id);
    const seconds = (pending ?? Number(stateObj.state)) * factor;
    // Counted on from when the card sent the value, or from when the appliance last reported it
    const since = pending !== undefined ? this._pending[stateObj.entity_id].time : stateObj.last_updated;
    return {
      key,
      id: stateObj.entity_id,
      factor,
      running: seconds > 0,
      left: seconds > 0 ? Math.max(0, Math.ceil(seconds - secondsSince(since))) : 0,
      // chris-mc1 sets no limit: the appliances stop at 24 hours
      max: Math.min(Number(stateObj.attributes.max) || 86400, 86400),
      locked: this.locked(key),
    };
  }

  // Set and started from the card, then counted down to the second. With `idle: false` the
  // row is there only while the timer runs.
  _kitchenTimerRow(d, { idle = true } = {}) {
    const timer = this._kitchenTimer();
    if (!timer || (!idle && !timer.running)) return "";
    // One still running can be cancelled with the appliance off too
    const off = (timer.running ? d.remoteControlOff : d.blocked && !d.pickStarts) || timer.locked;
    const draft = clamp(this._timerDraft ?? 0, 0, timer.max);
    if (timer.running) this._ticking = true;
    const time = timerClock(timer.running ? timer.left : draft);
    // Narrow cards drop the label and the unit
    const text =
      timer.running || draft > 0 ? `${esc(time.value)}<span class="unit"> ${esc(time.unit)}</span>` : esc(this._t("none"));
    const stepButton = (delta, icon, disabled) =>
      `<button data-action="timer-step" data-delta="${delta}" ${disabled ? "disabled" : ""} aria-label="${delta > 0 ? "+" : "-"}">
            <ha-icon icon="${icon}"></ha-icon></button>`;
    const [action, icon, label, tonal, disabled] = timer.running
      ? ["timer-cancel", "mdi:close", "kitchen_timer_cancel", false, off]
      : ["timer-start", "mdi:play", "kitchen_timer_start", true, off || draft <= 0];
    return `
      <div class="row timer">
        <div class="row-label"><ha-icon icon="mdi:timer-sand"></ha-icon><span>${esc(this._t("kitchen_timer"))}</span></div>
        <div class="stepper ${timer.running ? "live" : ""}">
          ${timer.running ? "" : stepButton(-timerStep(draft, -1), "mdi:minus", off || draft <= 0)}
          <span class="num">${text}</span>
          ${timer.running ? "" : stepButton(timerStep(draft, 1), "mdi:plus", off || draft >= timer.max)}
        </div>
        <button class="ctrl square ${tonal ? "tonal" : ""}" data-action="${action}" ${disabled ? "disabled" : ""}
          title="${esc(this._t(label))}" aria-label="${esc(this._t(label))}"><ha-icon icon="${icon}"></ha-icon></button>
      </div>`;
  }

  // `live`: the value can change while a program runs
  _optionStepper(key, { label, icon, format, live = false }) {
    const stateObj = this.st(key);
    if (!stateObj || UNAVAILABLE.has(stateObj.state)) return "";
    const options = stepOptions(key, stateObj.attributes.options);
    const current = this._pendingVal(stateObj.entity_id) ?? stateObj.state;
    const index = options.indexOf(current);
    const off = (this._d.running && !live) || this._d.blocked || this.locked(key);
    return this._stepperRow({
      label,
      icon,
      text: format ? format(current) : this._fmtState(stateObj, current),
      pending: this._pending[stateObj.entity_id] !== undefined,
      action: "option-step",
      key,
      step: 1,
      minus: off || index <= 0,
      plus: off || index >= options.length - 1,
    });
  }

  // The name of a select's option: the integration's translation, unless a card has its own
  _optionLabel(key, option) {
    return this._fmtState(this.st(key), option);
  }

  // A select with many options, opened in a list like the programs
  _selectRow(key, { label, icon }) {
    const stateObj = this.st(key);
    if (!stateObj || UNAVAILABLE.has(stateObj.state)) return "";
    const current = this._pendingVal(stateObj.entity_id) ?? stateObj.state;
    const disabled = this._d.running || this._d.blocked || this.locked(key);
    return `
      <button class="select" data-action="open-select" data-key="${esc(key)}" ${disabled ? "disabled" : ""}>
        <ha-icon icon="${esc(icon)}"></ha-icon>
        <span class="sel-text">
          <span class="lbl">${esc(label)}</span>
          <span class="val">${esc(current === "off" ? this._t("none") : this._optionLabel(key, current))}</span>
        </span>
        <ha-icon class="chev" icon="mdi:chevron-down"></ha-icon>
      </button>`;
  }

  _segmented(key, { label, icon, format }) {
    const stateObj = this.st(key);
    if (!stateObj || UNAVAILABLE.has(stateObj.state)) return "";
    const options = stateObj.attributes.options || [];
    if (options.length < 2 || options.length > 6) return "";
    const current = this._pendingVal(stateObj.entity_id) ?? stateObj.state;
    const disabled = this._d.running || this._d.blocked || this.locked(key);
    return `
      <div class="row">
        <div class="row-label"><ha-icon icon="${esc(icon || stateObj.attributes.icon || "mdi:format-list-numbered")}"></ha-icon><span>${esc(label)}</span></div>
        <div class="segmented" role="radiogroup">
          ${options
            .map(
              (option) => `
            <button class="${option === current ? "sel" : ""}" role="radio" aria-checked="${option === current}"
              data-action="select" data-key="${esc(key)}" data-option="${esc(option)}" ${disabled ? "disabled" : ""}>
              ${esc(format ? format(option) : this._fmtState(stateObj, option))}</button>`,
            )
            .join("")}
        </div>
      </div>`;
  }

  // Delayed start comes in three shapes: the appliance's own "start in" number, or the
  // fork's "Delay start" number (minutes) or select (+1 h ... +24 h). The fork applies its
  // own delay when Start is pressed; the appliance's number needs the start_program action.
  _delay() {
    if (this.ok("number_delay_start")) {
      const stateObj = this.st("number_delay_start");
      const factor = UNIT_SECONDS[stateObj.attributes.unit_of_measurement] ?? 60;
      const value = this._pendingVal(stateObj.entity_id) ?? Number(stateObj.state);
      return { kind: "number", key: "number_delay_start", factor, seconds: value * factor, native: true };
    }
    if (this.ok("select_delay_start")) {
      const stateObj = this.st("select_delay_start");
      const option = this._pendingVal(stateObj.entity_id) ?? stateObj.state;
      const options = stateObj.attributes.options || [];
      return { kind: "select", key: "select_delay_start", option, options, seconds: delayOptionSeconds(option), native: true };
    }
    if (this.ok("number_oven_start_in_relative")) {
      const stateObj = this.st("number_oven_start_in_relative");
      const value = this._pendingVal(stateObj.entity_id) ?? Number(stateObj.state);
      return { kind: "number", key: "number_oven_start_in_relative", factor: 1, seconds: value, native: false };
    }
    return null;
  }

  _delayValue() {
    return this._delay()?.seconds ?? 0;
  }

  _delayControl(step) {
    const delay = this._delay();
    if (!delay) return "";
    const format = (seconds) => (seconds > 0 ? durationText(seconds) : this._t("none"));
    const label = this._t("delay");
    const icon = "mdi:timer-plus-outline";
    if (delay.kind === "select") {
      const index = delay.options.indexOf(delay.option);
      const off = this._d.blocked || this.locked(delay.key);
      return this._stepperRow({
        label,
        icon,
        text: format(delay.seconds),
        pending: this._pending[this.eid(delay.key)] !== undefined,
        action: "delay-option",
        key: delay.key,
        step: 1,
        minus: off || index <= 0,
        plus: off || index >= delay.options.length - 1,
      });
    }
    return this._stepper(delay.key, {
      label,
      icon,
      step: Math.max(1, step / delay.factor),
      format: (value) => format(value * delay.factor),
    });
  }

  _actions(d) {
    if (d.off) return this._powerOn();
    const buttons = [];
    const button = (action, icon, text, { key, primary = false, iconOnly = false, blocked = false } = {}) => {
      const armed = key === "button_abort_program" && !!this._stopArmed;
      if (armed) [text, iconOnly] = [this._t("stop_confirm"), false];
      const disabled = blocked || d.remoteControlOff || (key && (!this.st(key) || this.val(key) === "unavailable"));
      return `
        <button class="ctrl ${primary ? "primary" : ""} ${iconOnly ? "icon-only" : ""} ${armed ? "confirm" : ""}" data-action="${action}"
          ${key ? `data-key="${esc(key)}"` : ""} ${disabled ? "disabled" : ""}
          title="${esc(text)}" aria-label="${esc(text)}">
          <ha-icon icon="${esc(icon)}"></ha-icon>${iconOnly ? "" : `<span>${esc(text)}</span>`}
        </button>`;
    };
    const stop = (iconOnly) =>
      this.eid("button_abort_program")
        ? button("press", "mdi:stop", this._t("stop"), { key: "button_abort_program", iconOnly })
        : "";

    // Stop is icon-only when there's a main button next to it
    if (d.op === "Run" || d.op === "ActionRequired") {
      const pause = this.eid("button_oven_pause");
      if (pause) buttons.push(button("press", "mdi:pause", this._t("pause"), { key: "button_oven_pause" }));
      buttons.push(stop(!!pause));
    } else if (d.op === "Pause") {
      const resume = this.eid("button_oven_resume");
      if (resume) buttons.push(button("press", "mdi:play", this._t("resume"), { key: "button_oven_resume", primary: true }));
      buttons.push(stop(!!resume));
    } else if (d.op === "DelayedStart") {
      buttons.push(stop(false));
    } else if (this.eid("button_start_program")) {
      const delay = this._delayValue();
      const text = delay > 0 ? this._t("start_delayed", { t: durationText(delay) }) : this._t("start");
      buttons.push(
        button("start", delay > 0 ? "mdi:timer-play-outline" : "mdi:play", text, {
          primary: true,
          blocked: !d.program || d.remoteStartBlocked || d.startUnavailable,
        }),
      );
    }
    // Some washers keep the program locked until the end message is confirmed (fork 2.0.0b7):
    // the button is there only while the appliance shows the message
    const acknowledge = this.eid("button_acknowledge_program_message");
    if (acknowledge && this.val("button_acknowledge_program_message") !== "unavailable") {
      buttons.unshift(button("press", "mdi:check", this._t("acknowledge"), { key: "button_acknowledge_program_message" }));
    }
    const html = buttons.filter(Boolean).join("");
    return html ? `<div class="actions">${html}</div>` : "";
  }

  // Shown right above the buttons they explain
  _hints(d, { start = true } = {}) {
    if (d.off) return "";
    const hints = [];
    if (d.remoteControlOff) hints.push(["mdi:remote-off", this._t("hint_remote_off")]);
    else if (start && !d.running && d.remoteStartBlocked) hints.push(["mdi:remote-off", this._t("hint_remote_start")]);
    else if (start && !d.running && d.startUnavailable && !d.pickStarts) {
      if (this._doorOpen()) hints.push(["mdi:door-open", this._t("hint_close_door")]);
      else hints.push(["mdi:information-outline", this._t("hint_start_unavailable")]);
    }
    if (d.pickStarts) hints.push(["mdi:information-outline", this._t("hint_pick_starts")]);
    if (d.localControl) hints.push(["mdi:gesture-tap-button", this._t("hint_local")]);
    return hints
      .map(([icon, text]) => this._alert("info", icon, text))
      .join("");
  }

  _doorOpen() {
    const sensor = this.val("sensor_door_state");
    if (sensor && !UNAVAILABLE.has(sensor)) return ["open", "ajar"].includes(sensor.toLowerCase());
    return this.val("binary_sensor_door_state") === "on";
  }

  _doorBadge() {
    const sensor = this.st("sensor_door_state");
    const binary = this.st("binary_sensor_door_state");
    let state = null;
    let key = null;
    if (sensor && !UNAVAILABLE.has(sensor.state)) {
      state = sensor.state;
      key = "sensor_door_state";
    } else if (binary && !UNAVAILABLE.has(binary.state)) {
      state = binary.state === "on" ? "open" : "closed";
      key = "binary_sensor_door_state";
    }
    if (!state) return "";
    const icons = { open: "mdi:door-open", ajar: "mdi:door-open", locked: "mdi:door-closed-lock", closed: "mdi:door-closed" };
    const color = state === "open" || state === "ajar" ? "var(--accent)" : undefined;
    return this._badge(icons[state] || "mdi:door", this._t(`door.${state}`), { key, color });
  }

  _lastCycleBadges() {
    // With the total consumption sensors the badge opens the consumption sheet
    const action = this._hasUsage() ? "open-usage" : undefined;
    const metrics = [
      ["sensor_energy_consumed_last", USAGE_METRICS.energy],
      ["sensor_water_consumed_last", USAGE_METRICS.water],
    ].filter(([key]) => this.ok(key));
    if (!metrics.length) return action ? [this._badge("mdi:chart-bar", this._t("usage"), { action })] : [];
    // Energy and water of the last cycle in one badge, each value with its own icon
    return [
      this._badge(null, null, {
        key: metrics[0][0],
        label: this._t("last_cycle"),
        action,
        parts: metrics.map(([key, metric]) => ({ icon: metric.icon, color: metric.color, text: this._consumption(key) })),
      }),
    ];
  }

  // --- Consumption -----------------------------------------------------------

  // A consumption value with fixed decimals, whatever display precision the entity has
  _consumption(key) {
    const stateObj = this.st(key);
    if (!stateObj || UNAVAILABLE.has(stateObj.state)) return "";
    const value = Number(stateObj.state);
    const unit = stateObj.attributes.unit_of_measurement || "";
    if (!Number.isFinite(value)) return this._fmtState(stateObj);
    return `${this._num(value, unit === "L" ? 0 : 2)} ${unit}`.trim();
  }

  // Totals with a value: some appliances, such as a Bosch WRB247C0IT dryer, list the
  // consumption among their features but never report it, so the entity stays unavailable.
  // While the appliance is disconnected every entity is: its statistics are still there.
  _usageMetrics() {
    const offline = this.val("connection") === "off";
    return Object.keys(USAGE_METRICS).filter((name) => {
      const total = USAGE_METRICS[name].total;
      return this.ok(total) || (offline && !!this._found[total]);
    });
  }

  _hasUsage() {
    return this._usageMetrics().length > 0;
  }

  // Every entity of a key, stale ones too: after a migration the old one keeps the history
  _statisticIds(key) {
    return (this._found[key] || []).map((c) => c.id);
  }

  async _loadUsage() {
    const now = new Date(Date.now());
    const months = Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 11 + i, 1));
    const ids = {
      energy: this._statisticIds(USAGE_METRICS.energy.total),
      water: this._statisticIds(USAGE_METRICS.water.total),
      cycles: this._statisticIds("sensor_count_completed"),
    };
    const usage = { months, series: {} };
    try {
      // By day, added up into months: the first day also tells from when the history starts
      const result = await this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: months[0].toISOString(),
        statistic_ids: [...new Set(Object.values(ids).flat())],
        period: "day",
        types: ["change"],
        units: { energy: "kWh", volume: "L" },
      });
      usage.days = {};
      usage.first = {};
      for (const [name, list] of Object.entries(ids)) {
        const series = months.map(() => null);
        const days = [];
        for (const id of list) {
          for (const row of result?.[id] || []) {
            const start = new Date(row.start);
            if (!(usage.first[name] <= start)) usage.first[name] = start;
            if (!Number.isFinite(row.change)) continue;
            days.push({ start, change: row.change });
            const index = months.findIndex((m) => m.getFullYear() === start.getFullYear() && m.getMonth() === start.getMonth());
            if (index >= 0) series[index] = (series[index] ?? 0) + row.change;
          }
        }
        usage.series[name] = series;
        usage.days[name] = days;
      }
      const firsts = [usage.first.energy, usage.first.water].filter(Boolean);
      usage.since = firsts.length ? new Date(Math.min(...firsts)) : null;
    } catch (err) {
      usage.error = true;
    }
    this._usage = usage;
    if (this._sheet?.type === "usage") this._renderSheet();
  }

  _usageBody() {
    const usage = this._usage;
    const metric = this._sheet.metric || "energy";
    if (!USAGE_METRICS[metric]) return "";
    const lang = this._hass?.locale?.language || this._lang;
    const month = (date, style) => new Intl.DateTimeFormat(lang, { month: style }).format(date);
    const metrics = Object.entries(USAGE_METRICS).filter(([name]) => this._usageMetrics().includes(name));
    const loaded = usage && !usage.error;
    const sum = (values) => {
      const known = values.filter((v) => v != null);
      return known.length ? known.reduce((a, b) => a + b, 0) : null;
    };
    const day = (date) => new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" }).format(date).replace(".", "");
    // The history can start later than this month or this year, for example after a migration
    const since = loaded ? usage.since : null;
    const thisMonth = usage?.months?.at(-1);
    const period = since && since > thisMonth ? this._t("since", { d: day(since) }) : this._t("this_month");

    const tiles = metrics
      .map(([name, m]) => {
        const value = loaded ? usage.series[name]?.at(-1) : null;
        return `
          <button class="usage-tile ${name === metric ? "sel" : ""}" data-action="usage-metric" data-metric="${name}"
            style="--metric:${m.color}" aria-pressed="${name === metric}">
            <span class="ut-head"><ha-icon icon="${esc(m.icon)}"></ha-icon>${esc(this._t(name))}</span>
            <span class="ut-value">${value != null ? `${esc(this._num(value, m.digits))}<span class="unit">${m.unit}</span>` : "-"}</span>
            <span class="ut-sub">${esc(period)}</span>
          </button>`;
      })
      .join("");

    const series = loaded ? usage.series[metric]?.slice(-6) || [] : Array(6).fill(null);
    const months = (usage?.months || []).slice(-6);
    const max = Math.max(...series.filter((v) => v != null), 0);
    const columns = series
      .map((value, i) => {
        const pct = max > 0 && value != null ? Math.max(4, (value / max) * 100) : 0;
        const label = months[i] ? month(months[i], "short").replace(".", "") : "";
        return `
          <div class="col ${i === series.length - 1 ? "current" : ""}">
            <div class="bar-area">
              <span class="v">${value != null ? esc(this._num(value, USAGE_METRICS[metric].digits)) : ""}</span>
              <div class="bar ${value == null ? "empty" : ""}" style="height:${pct * 0.82}%"></div>
            </div>
            <span class="m">${esc(label)}</span>
          </div>`;
      })
      .join("");

    // Rows with both metrics side by side
    const pair = (energy, water) => [energy, water].filter(Boolean).join(" · ");
    const fmt = (name, value, digits = USAGE_METRICS[name].digits) =>
      value != null && this._found[USAGE_METRICS[name].total] ? `${this._num(value, digits)} ${USAGE_METRICS[name].unit}` : "";
    const rows = [];
    const last = pair(this._consumption("sensor_energy_consumed_last"), this._consumption("sensor_water_consumed_last"));
    // The fork has the end of the last program on the start counter, disabled by default
    const lastEnd = new Date(this.st("sensor_count_started")?.attributes["Last End"] ?? NaN);
    const lastDate = Number.isFinite(lastEnd.getTime())
      ? new Intl.DateTimeFormat(lang, {
          weekday: "short",
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: this._hourCycle(),
        }).format(lastEnd)
      : "";
    if (last) rows.push(["mdi:history", this._t("last_cycle"), last, lastDate]);
    if (loaded) {
      // Only over the days with both the consumption and the number of cycles
      const perCycle = (name) => {
        if (!usage.first[name] || !usage.first.cycles) return null;
        const from = Math.max(usage.first[name], usage.first.cycles);
        const total = (days) => sum(days.filter((d) => d.start >= from).map((d) => d.change));
        const cycles = total(usage.days.cycles);
        return cycles > 0 ? total(usage.days[name]) / cycles : null;
      };
      const average = pair(fmt("energy", perCycle("energy"), 2), fmt("water", perCycle("water"), 0));
      if (average) rows.push(["mdi:approximately-equal", this._t("per_cycle"), average]);
      const yearStart = new Date(new Date(Date.now()).getFullYear(), 0, 1);
      const thisYear = (name) => sum((usage.series[name] || []).filter((_, i) => usage.months[i] >= yearStart));
      const yearText = pair(fmt("energy", thisYear("energy")), fmt("water", thisYear("water")));
      // Only when the history covers more than this month, which the tiles show already
      if (yearText && since && since < thisMonth) {
        rows.push(["mdi:calendar-blank-outline", since > yearStart ? this._t("since", { d: day(since) }) : this._t("this_year"), yearText]);
      }
    }
    const total = pair(this._consumption(USAGE_METRICS.energy.total), this._consumption(USAGE_METRICS.water.total));
    if (total) rows.push(["mdi:sigma", this._t("total"), total]);

    const empty = loaded && !series.some((v) => v != null);
    const message = usage?.error ? "usage_error" : empty ? "usage_none" : null;
    return `
      <div class="sheet-body usage">
        <div class="usage-tiles">${tiles}</div>
        <div class="section-label">${esc(this._t("last_months"))} · ${USAGE_METRICS[metric].unit}</div>
        ${usage?.error ? "" : `<div class="chart ${loaded ? "" : "loading"}" style="--metric:${USAGE_METRICS[metric].color}">${columns}</div>`}
        ${message ? `<div class="note">${esc(this._t(message))}</div>` : ""}
        <div class="usage-rows">${rows
          .map(
            ([icon, label, value, secondary]) => `
          <div class="row"><div class="row-label"><ha-icon icon="${esc(icon)}"></ha-icon>
            <div class="row-text"><span>${esc(label)}</span>${secondary ? `<span class="secondary">${esc(secondary)}</span>` : ""}</div></div>
            <span class="row-value">${esc(value)}</span></div>`,
          )
          .join("")}</div>
      </div>`;
  }

  // --- Actions ---------------------------------------------------------------

  _onClick(ev) {
    const el = ev.target.closest?.("[data-action]");
    if (!el || el.disabled) return;
    const action = el.dataset.action;
    const key = el.dataset.key;
    const entityId = key ? this.eid(key) : el.dataset.entity;

    switch (action) {
      case "more-info":
        if (entityId) fire(this, "hass-more-info", { entityId });
        break;
      case "device":
        navigate(`/config/devices/device/${this._config.device_id}`);
        break;
      case "toggle": {
        if (!entityId) return;
        const current = this._pendingVal(entityId) ?? this._hass.states[entityId]?.state;
        this._pending[entityId] = { value: current === "on" ? "off" : "on", time: Date.now() };
        this._render();
        this._call(entityId.split(".")[0], "toggle", { entity_id: entityId });
        break;
      }
      case "power-on":
        this._setPower(true);
        break;
      case "power-toggle": {
        const power = this._power();
        if (power) this._setPower(!power.on);
        break;
      }
      case "press":
        if (key === "button_abort_program" && !this._stopConfirmed()) break;
        if (entityId) this._call("button", "press", { entity_id: entityId });
        break;
      case "start":
        this._start();
        break;
      case "step":
        this._step(key, Number(el.dataset.delta));
        break;
      case "select":
        this._select(key, el.dataset.option);
        break;
      case "option-step": {
        const stateObj = this.st(key);
        if (!stateObj) break;
        const options = stepOptions(key, stateObj.attributes.options);
        const current = this._pendingVal(stateObj.entity_id) ?? stateObj.state;
        const index = clamp(options.indexOf(current) + Number(el.dataset.delta), 0, options.length - 1);
        if (options[index] !== current) this._select(key, options[index]);
        break;
      }
      case "open-select":
        this._openSheet({ type: "select", key, title: el.querySelector(".lbl")?.textContent });
        break;
      case "pick-option":
        this._select(key, el.dataset.option);
        this._dialog.close();
        break;
      case "delay-option": {
        const delay = this._delay();
        if (delay?.kind !== "select") break;
        const index = clamp(delay.options.indexOf(delay.option) + Number(el.dataset.delta), 0, delay.options.length - 1);
        this._select(delay.key, delay.options[index]);
        break;
      }
      case "timer-step": {
        // Only on the card until Start: the appliance starts the timer as soon as it gets a value
        const timer = this._kitchenTimer();
        if (!timer) break;
        const delta = Number(el.dataset.delta);
        const size = Math.abs(delta);
        this._timerDraft = clamp(Math.round(((this._timerDraft ?? 0) + delta) / size) * size, 0, timer.max);
        this._render();
        break;
      }
      case "timer-start":
      case "timer-cancel": {
        const timer = this._kitchenTimer();
        if (!timer) break;
        const value = action === "timer-start" ? (this._timerDraft ?? 0) / timer.factor : 0;
        this._pending[timer.id] = { value, number: true, time: Date.now() };
        this._render();
        this._call("number", "set_value", { entity_id: timer.id, value });
        break;
      }
      case "open-programs":
        this._openSheet({ type: "programs" });
        break;
      case "open-usage": {
        this._usage = null;
        const [metric] = this._usageMetrics();
        this._openSheet({ type: "usage", metric });
        this._loadUsage();
        break;
      }
      case "usage-metric":
        this._sheet.metric = el.dataset.metric;
        this._renderSheet();
        break;
      case "pick-program":
        if (this._d?.pickStarts) {
          this._openSheet({ type: "confirm", option: el.dataset.option, title: this._programLabel(el.dataset.option) });
          break;
        }
        this._select("select_program", el.dataset.option);
        this._dialog.close();
        break;
      case "confirm-program":
        this._select("select_program", el.dataset.option);
        this._dialog.close();
        break;
      case "close":
        this._dialog.close();
        break;
      default:
        this._onAction(action, el);
    }
  }

  _onAction() {}

  async _call(domain, service, data) {
    try {
      await this._hass.callService(domain, service, data);
    } catch {
      // Home Assistant already shows the error
    }
  }

  _select(key, option) {
    const entityId = this.eid(key);
    if (!entityId) return;
    this._pending[entityId] = { value: option, time: Date.now() };
    this._render();
    this._call("select", "select_option", { entity_id: entityId, option });
  }

  // The lowest value the steps can reach
  _lowest(key) {
    return this.st(key)?.attributes.min ?? 0;
  }

  // Steps add up and the value is sent after a short pause, like the thermostat card
  _step(key, delta) {
    const entityId = this.eid(key);
    const stateObj = this._hass.states[entityId];
    if (!stateObj) return;
    const { max = 100 } = stateObj.attributes;
    const current = this._pendingVal(entityId) ?? Number(stateObj.state);
    const size = Math.abs(delta);
    const next = clamp(Math.round((current + delta) / size) * size, this._lowest(key), max);
    if (next === current) return;
    this._pending[entityId] = { value: next, number: true, time: Date.now() };
    this._render();
    clearTimeout(this._timers[entityId]);
    this._timers[entityId] = setTimeout(() => {
      // Gone when the appliance already reports this value, or the steps went back to it
      const pending = this._pending[entityId];
      if (pending?.value !== next) return;
      pending.time = Date.now();
      this._call("number", "set_value", { entity_id: entityId, value: next });
    }, 900);
  }

  _start() {
    const delay = this._delay();
    if (delay && !delay.native && delay.seconds > 0) {
      this._call(DOMAIN, "start_program", {
        device_id: this._config.device_id,
        start_in: {
          hours: Math.floor(delay.seconds / 3600),
          minutes: Math.floor((delay.seconds % 3600) / 60),
          seconds: 0,
        },
      });
    } else {
      this._call("button", "press", { entity_id: this.eid("button_start_program") });
    }
  }

  // --- Dialog ----------------------------------------------------------------

  _openSheet(sheet) {
    this._sheet = sheet;
    this._query = "";
    this._sheetStatic.innerHTML = this._sheetHead();
    this._renderSheet();
    if (!this._dialog.open) this._dialog.showModal();
    this._sheetDynamic.scrollTop = 0;
    const selected = this._sheetDynamic.querySelector(".selected");
    if (selected) selected.scrollIntoView({ block: "center" });
  }

  _sheetHead() {
    if (["select", "usage", "confirm"].includes(this._sheet.type)) {
      const title = this._sheet.type === "usage" ? this._t("usage") : this._sheet.title;
      return `
        <div class="sheet-head">
          <div class="sheet-title">${esc(title || "")}</div>
          <button class="icon-btn" data-action="close" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button>
        </div>`;
    }
    if (this._sheet.type !== "programs") return "";
    const options = this.st("select_program")?.attributes.options || [];
    const search =
      options.length > 12
        ? `<div class="search-wrap"><ha-icon class="search-icon" icon="mdi:magnify"></ha-icon>
             <input class="search" type="search" placeholder="${esc(this._t("search"))}" aria-label="${esc(this._t("search"))}"></div>`
        : "";
    return `
      <div class="sheet-head">
        <div class="sheet-title">${esc(this._t("choose_program"))}</div>
        <button class="icon-btn" data-action="close" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button>
      </div>${search}`;
  }

  _renderSheet() {
    if (!this._sheet) return;
    morph(this._sheetDynamic, this._sheetBody());
  }

  _sheetBody() {
    if (this._sheet.type === "usage") return this._usageBody();
    if (this._sheet.type === "confirm") {
      return `
        <div class="sheet-body">
          <div class="actions">
            <button class="ctrl primary" data-action="confirm-program" data-option="${esc(this._sheet.option)}"><ha-icon icon="mdi:play"></ha-icon><span>${esc(this._t("start"))}</span></button>
          </div>
        </div>`;
    }
    if (this._sheet.type === "select") {
      const stateObj = this.st(this._sheet.key);
      if (!stateObj) return "";
      const current = this._pendingVal(stateObj.entity_id) ?? stateObj.state;
      return (stateObj.attributes.options || [])
        .map(
          (option) => `
          <button class="item ${option === current ? "selected" : ""}" data-action="pick-option"
            data-key="${esc(this._sheet.key)}" data-option="${esc(option)}">
            <span>${esc(this._optionLabel(this._sheet.key, option))}</span>
            ${option === current ? '<ha-icon icon="mdi:check"></ha-icon>' : ""}
          </button>`,
        )
        .join("");
    }
    if (this._sheet.type !== "programs") return "";
    const stateObj = this.st("select_program");
    const current = this._d?.program;
    const query = normalize(this._query.trim());
    const groups = {};
    for (const option of stateObj?.attributes.options || []) {
      const label = this._programLabel(option);
      if (query && !normalize(label).includes(query)) continue;
      const group = programInfo(option).group;
      (groups[group] ||= []).push({ option, label });
    }
    // The integrations sort by the internal key, which can be far from the name shown
    if (this.kind === "washer" || this.kind === "dryer") {
      groups.other?.sort((a, b) => a.label.localeCompare(b.label, this._lang, { numeric: true }));
    }
    const names = GROUP_ORDER.filter((g) => groups[g]);
    if (!names.length) return `<div class="nothing">${esc(this._t("no_results"))}</div>`;
    const showHeaders = names.length > 1;
    return names
      .map((group) => {
        const items = groups[group]
          .map(
            ({ option, label }) => `
          <button class="item ${option === current ? "selected" : ""}" data-action="pick-program" data-option="${esc(option)}">
            <ha-icon icon="${GROUP_ICONS[group] || this.meta.programIcon}"></ha-icon>
            <span>${esc(label)}</span>
            ${option === current ? '<ha-icon icon="mdi:check"></ha-icon>' : ""}
          </button>`,
          )
          .join("");
        return `${showHeaders ? `<div class="subheader">${esc(this._t(`groups.${group}`))}</div>` : ""}${items}`;
      })
      .join("");
  }
}

// ---------------------------------------------------------------------------
// Washer, dryer and dishwasher
// ---------------------------------------------------------------------------

// The operation states that count as running time: a pause doesn't end a run
const TODAY_ACTIVE = new Set(["run", "pause", "actionrequired", "aborting"]);
const TODAY_REFRESH = 5 * 60 * 1000;

// How long the appliance ran since a time in milliseconds and how many runs began after it, from
// states as { s, lu, lc } with times in seconds. A run under way at that time isn't a new start.
function runsSince(rows, from, now) {
  let ms = 0;
  let starts = 0;
  let begin = null;
  for (const row of rows) {
    const state = String(row.s).toLowerCase();
    // A lost connection doesn't end a run
    if (UNAVAILABLE.has(state)) continue;
    const time = Math.max(from, 1000 * (row.lc ?? row.lu));
    if (TODAY_ACTIVE.has(state)) {
      if (begin === null) {
        begin = time;
        if (time > from + 1000) starts += 1;
      }
    } else if (begin !== null) {
      ms += time - begin;
      begin = null;
    }
  }
  if (begin !== null) ms += Math.max(0, now - begin);
  return { ms, starts };
}

// A finished program is pointed out for a day at most
const DONE_LOOKBACK = 24 * 60 * 60 * 1000;

const rowTime = (row) => 1000 * (row.lc ?? row.lu);

// When the last program finished, in milliseconds, unless another run began or the door was
// opened since. States as { s, lu, lc } with times in seconds.
function finishedSince(operation, door) {
  let finished = null;
  for (const row of operation) {
    const state = String(row.s).toLowerCase();
    // A lost connection doesn't finish the program a second time
    if (UNAVAILABLE.has(state)) continue;
    if (state === "finished") finished ??= rowTime(row);
    else if (TODAY_ACTIVE.has(state) || state === "delayedstart") finished = null;
  }
  if (finished === null) return null;
  const opened = door.some((row) => rowTime(row) > finished && ["open", "ajar", "on"].includes(String(row.s).toLowerCase()));
  return opened ? null : finished;
}

class CycleCard extends HomeConnectCard {
  // The history of the operation state and the door over the last day, read again after a change
  _loadDone(states) {
    const key = states.map((stateObj) => `${stateObj.entity_id}|${stateObj.last_changed}`).join();
    const now = Date.now();
    if (this._doneAsked?.key === key && now - this._doneAsked.at < TODAY_REFRESH) return;
    this._doneAsked = { key, at: now };
    this._hass
      .callWS({
        type: "history/history_during_period",
        start_time: new Date(now - DONE_LOOKBACK).toISOString(),
        end_time: new Date(now).toISOString(),
        entity_ids: states.map((stateObj) => stateObj.entity_id),
        include_start_time_state: true,
        significant_changes_only: false,
        minimal_response: true,
        no_attributes: true,
      })
      .then((result) => {
        this._done = { id: states[0].entity_id, rows: result ?? {} };
        this._render();
      })
      // Without the recorder there's no reminder
      .catch(() => {});
  }

  _doneKey() {
    return `homeconnect-cards:done:${this._config.device_id}`;
  }

  // Stays until the door is opened, another program starts or it's tapped away
  _extraAlerts() {
    const operation = this.st("sensor_operation_state");
    if (!this._config.show_done_alert || !operation || !this._hass.callWS) return "";
    const door = this.st("sensor_door_state") || this.st("binary_sensor_door_state");
    const states = door ? [operation, door] : [operation];
    this._loadDone(states);
    if (this._done?.id !== operation.entity_id) return "";
    // The recorder writes late: add the current states when the history doesn't have them yet
    const [rows, doorRows = []] = states.map((stateObj) => {
      const list = [...(this._done.rows[stateObj.entity_id] ?? [])];
      const changed = Date.parse(stateObj.last_changed) / 1000;
      if (!list.length || changed > rowTime(list[list.length - 1]) / 1000) list.push({ s: stateObj.state, lc: changed });
      return list;
    });
    const finished = finishedSince(rows, doorRows);
    if (finished === null || ["open", "ajar", "on"].includes(door?.state) || Date.now() - finished > DONE_LOOKBACK) return "";
    this._doneAt = Math.round(finished / 1000);
    let dismissed = null;
    try {
      dismissed = Number(localStorage.getItem(this._doneKey()));
    } catch {
      // Storage can be blocked: the reminder then comes back after a reload
    }
    if (this._doneDismissed === this._doneAt || dismissed === this._doneAt) return "";
    const text = this._t("done_waiting", { t: this._clock(0, finished) });
    return `<div class="alert success" role="button" tabindex="0" data-action="done-dismiss"><ha-icon icon="mdi:basket-check-outline"></ha-icon><span>${esc(text)}</span></div>`;
  }

  _onAction(action) {
    if (action !== "done-dismiss") return;
    this._doneDismissed = this._doneAt;
    try {
      localStorage.setItem(this._doneKey(), String(this._doneAt));
    } catch {
      // Kept for as long as the card is open
    }
    this._render();
  }

  // Today's states from the recorder, read again after a change and every five minutes
  _loadToday(stateObj, from) {
    const id = stateObj.entity_id;
    const key = `${id}|${from}|${stateObj.last_changed}`;
    const now = Date.now();
    if (this._todayAsked?.key === key && now - this._todayAsked.at < TODAY_REFRESH) return;
    this._todayAsked = { key, at: now };
    this._hass
      .callWS({
        type: "history/history_during_period",
        start_time: new Date(from).toISOString(),
        end_time: new Date(now).toISOString(),
        entity_ids: [id],
        include_start_time_state: true,
        significant_changes_only: false,
        minimal_response: true,
        no_attributes: true,
      })
      .then((result) => {
        this._today = { id, from, rows: result?.[id] ?? [] };
        this._render();
      })
      // Without the recorder there's no badge
      .catch(() => {});
  }

  // Running time and starts since midnight
  _todayBadge() {
    const stateObj = this.st("sensor_operation_state");
    if (!this._config.show_today || !stateObj || !this._hass.callWS) return "";
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    const from = midnight.getTime();
    this._loadToday(stateObj, from);
    const today = this._today;
    if (!today || today.id !== stateObj.entity_id || today.from !== from) return "";
    // The recorder writes late: add the current state when the history doesn't have it yet
    const rows = [...today.rows];
    const last = rows.length ? (rows[rows.length - 1].lc ?? rows[rows.length - 1].lu) : 0;
    const changed = Date.parse(stateObj.last_changed) / 1000;
    if (changed > last) rows.push({ s: stateObj.state, lc: changed });
    const { ms, starts } = runsSince(rows, from, Date.now());
    if (!starts && ms < 60000) return "";
    const form = new Intl.PluralRules(this._lang).select(starts);
    const count = this._t(`starts_${form === "one" || form === "few" ? form : "other"}`, { n: starts });
    return this._badge("mdi:chart-timeline-variant", `${durationText(ms / 1000)} · ${count}`, {
      key: "sensor_operation_state",
      label: this._t("today"),
    });
  }

  _extraBadges() {
    return [this._todayBadge()];
  }

  _times() {
    const remaining = toSeconds(this.st("sensor_remaining_program_time"));
    const estimate = toSeconds(this.st("sensor_estimated_remaining_program_time"));
    const startIn = toSeconds(this.st("sensor_start_in"));
    const progress = this.numVal("sensor_program_progress");
    // Before the start the remaining time can be 0, as nothing is running: then the estimate counts.
    // A leftover minute doesn't, also when the hours give 60.0000001 seconds.
    let expected = remaining > 0 ? remaining : Math.round(estimate) > 60 ? estimate : null;
    // From 2.0.0b5 the fork reports those times only once a program runs. Before the start, the
    // finish time a washer or dryer proposes is the program's duration: the delay is added at start.
    if (expected == null && String(this.val("sensor_operation_state")).toLowerCase() === "ready") {
      const finishIn = toSeconds(this.st("sensor_finish_in"));
      if (Math.round(finishIn) > 60) expected = finishIn;
    }
    return { remaining, estimate, expected, startIn, progress };
  }

  // What a control needs to be there: while a program runs, only what the appliance still lets
  // change. The fork marks the rest as read-only, chris-mc1 makes it unavailable.
  _changeable(key) {
    return this.ok(key) && (!this._d.running || !(this._d.blocked || this.locked(key)));
  }

  // Washers and dryers tell which options can still change, dishwashers have a fixed list
  _liveOption(key) {
    return super._liveOption(key) || (this.kind !== "dishwasher" && this._changeable(key));
  }

  _liveOptionKeys() {
    return this._optionKeys().filter((key) => this._liveOption(key));
  }

  // The options turned on, as badges while the program runs and their switches are hidden
  _optionBadges() {
    return this._optionKeys()
      .filter((key) => this.on(key) && !this._liveOption(key))
      .map((key) => {
        const meta = OPTION_META[key] || {};
        const stateObj = this.st(key);
        return this._badge(meta.icon || stateObj.attributes.icon || "mdi:tune-variant", meta[this._lang] || this._entityName(stateObj), { key });
      });
  }

  // The energy and water the program is expected to use, relative to the most a program uses
  _forecastBadges(d) {
    if (d.collapsed || !this._config.show_forecast) return [];
    return [
      ["sensor_energy_forecast", "mdi:lightning-bolt", "forecast_energy", "var(--amber-color, #ffc107)"],
      ["sensor_water_forecast", "mdi:water", "forecast_water", "var(--blue-color, #2196f3)"],
    ]
      .filter(([key]) => this.ok(key))
      .map(([key, icon, label, color]) => this._badge(icon, this._fmtState(this.st(key)), { key, label: this._t(label), color }));
  }

  // Before the start, for the selected program
  _loadRecommendationBadge(d) {
    if (d.collapsed || d.running || !(this.numVal("sensor_laundry_load_recommendation") > 0)) return "";
    return this._badge("mdi:weight-kilogram", this._fmtState(this.st("sensor_laundry_load_recommendation")), {
      key: "sensor_laundry_load_recommendation",
      label: this._t("load_recommendation"),
    });
  }

  _phase() {
    for (const key of ["sensor_laundry_process_phase", "sensor_dryer_process_phase", "sensor_program_phase"]) {
      if (!this.ok(key)) continue;
      const value = String(this.val(key)).toLowerCase();
      const phases = STRINGS[this._lang].phase;
      const own = Object.keys(phases).find((phase) => phase.toLowerCase() === value);
      if (own !== undefined) return phases[own];
      return this._fmtState(this.st(key));
    }
    return "";
  }

  _hero(d) {
    const { remaining, expected, startIn, progress } = this._times();
    const phase = this._phase();
    if (d.op === "DelayedStart" && startIn != null) {
      const time = splitDuration(startIn);
      return dial({
        label: esc(this._t("starts_in")),
        big: time.value,
        unit: time.unit,
        sub: remaining != null ? esc(this._t("ends_at", { t: this._clock(startIn + remaining) })) : "",
      });
    }
    if (d.op === "Run" || d.op === "Pause" || d.op === "ActionRequired") {
      const time = splitDuration(remaining);
      return dial({
        pct: (progress ?? 0) / 100,
        color: d.op === "Pause" ? "var(--inactive)" : "var(--accent)",
        label: esc(phase || this._t(`op.${d.op}`)),
        big: time ? time.value : "-",
        unit: time ? time.unit : "",
        sub: esc(d.op === "Pause" ? this._t("op.Pause") : remaining != null ? this._t("ends_at", { t: this._clock(remaining) }) : ""),
        gap: progress != null ? `${Math.round(progress)}%` : "",
      });
    }
    if (d.op === "Finished") {
      const since = this.st("sensor_operation_state")?.last_changed;
      return dial({
        pct: 1,
        color: "var(--success-color, #43a047)",
        label: esc(this._t("op.Finished")),
        big: '<ha-icon icon="mdi:check"></ha-icon>',
        sub: since ? esc(this._t("finished_at", { t: this._clock(0, Date.parse(since)) })) : "",
      });
    }
    // Off, the last program can leave a minute behind
    const duration = d.off && Math.round(expected) <= 60 ? null : expected;
    const time = splitDuration(duration);
    return dial({
      label: esc(this._t("estimated")),
      big: time ? time.value : "-",
      unit: time ? time.unit : "",
      sub: duration != null && !d.off && (d.program || d.programHint) ? esc(this._t("ends_at", { t: this._clock(this._delayValue() + duration) })) : "",
    });
  }

  _compactHero(d) {
    const { remaining, expected, startIn, progress } = this._times();
    let left = this._phase() || this._t(`op.${d.op}`);
    let right = "";
    if (d.op === "DelayedStart" && startIn != null) {
      left = `${this._t("starts_in")} ${durationText(startIn)}`;
    } else if (d.running && remaining != null) {
      right = this._t("ends_at", { t: this._clock(remaining) });
      left = `${left} · ${durationText(remaining)}`;
    } else if (d.op === "Ready" && expected != null) {
      right = durationText(expected);
    }
    if (d.off && d.op !== "Finished") left = this._t("estimated");
    const bar = d.running ? `<div class="bar"><div style="width:${clamp(progress ?? 0, 0, 100)}%"></div></div>` : "";
    return `
      <div class="compact">
        <div class="compact-line"><span class="strong">${esc(left)}</span><span class="muted">${esc(right)}</span></div>
        ${bar}
      </div>`;
  }
}

class WasherCard extends CycleCard {
  static kind = "washer";

  // While the program runs its temperature stepper is hidden: the header says it with the program
  _statusText(d) {
    const text = super._statusText(d);
    const temperature = "select_laundry_option_temperature";
    if (!d.running || d.offline || !this._config.show_temperature || !this.ok(temperature)) return text;
    return `${text} · ${this._temperatureText(this.val(temperature))}`;
  }

  // Spin speeds such as rpm1400 read the same in every language: 1400 U/min, not RPM1400
  _spinBadgeText() {
    const value = String(this.val("sensor_laundry_spin_speed")).toLowerCase();
    return /^(off|rpm\d+)$/.test(value) ? this._spinText(value) : this._fmtState(this.st("sensor_laundry_spin_speed"));
  }

  _spinText(option) {
    if (option === "off") return this._t("spin_off");
    const rpm = String(option).match(/^rpm(\d+)$/);
    return rpm ? this._t("rpm", { n: rpm[1] }) : this._fmtState(this.st("select_laundry_spin_speed"), option);
  }

  _temperatureText(option) {
    if (option === "cold") return this._t("cold");
    const degrees = String(option).match(/^gc(\d+)$/);
    return degrees ? `${degrees[1]} °C` : this._fmtState(this.st("select_laundry_option_temperature"), option) || String(option);
  }

  _plusText(option) {
    const plus = String(option).match(/^plus(\d)$/);
    return plus ? `+${plus[1]}` : this._t("none");
  }

  _controls(d) {
    const idle = !d.running;
    return [
      this._programSelect(d),
      idle
        ? this._optionStepper("select_laundry_option_temperature", {
            label: this._t("temperature"),
            icon: "mdi:thermometer",
            format: (option) => this._temperatureText(option),
          })
        : "",
      this._changeable("select_laundry_spin_speed")
        ? this._optionStepper("select_laundry_spin_speed", {
            label: this._t("spin"),
            icon: "mdi:rotate-right",
            format: (option) => this._spinText(option),
            live: true,
          })
        : "",
      this._options(d, d.running ? this._liveOptionKeys() : this._optionKeys()),
      idle
        ? this._segmented("select_laundry_rinseplus", {
            label: this._t("rinse_plus"),
            icon: "mdi:water-sync",
            format: (option) => this._plusText(option),
          })
        : "",
      idle
        ? this._segmented("select_laundry_pretreatment", {
            label: this._t("pretreatment"),
            icon: "mdi:hand-wash-outline",
            format: (option) => (option === "off" ? this._t("none") : this._t(`pretreatment_values.${option}`)),
          })
        : "",
      idle
        ? this._optionStepper("select_laundry_soak_temperature", {
            label: this._t("soak_temperature"),
            icon: "mdi:thermometer-water",
            format: (option) => this._temperatureText(option),
          })
        : "",
      idle
        ? this._stepper("number_laundry_soak_duration", {
            label: this._t("soak_duration"),
            icon: "mdi:timer-sand",
            step: 900,
            format: (v) => durationText(v),
          })
        : "",
      idle
        ? this._segmented("select_laundry_hygienic_steam_intensity", {
            label: this._t("steam_intensity"),
            icon: "mdi:kettle-steam-outline",
            format: (option) => this._t(`intensity.${option}`),
          })
        : "",
      idle
        ? this._segmented("select_laundry_multiple_soak", {
            label: this._t("multiple_soak"),
            icon: "mdi:bucket-outline",
            format: (option) => this._plusText(option),
          })
        : "",
      idle ? this._selectRow("select_laundry_option_stains", { label: this._t("stains"), icon: "mdi:water-alert-outline" }) : "",
      d.running
        ? ""
        : this._stepper("number_duration", {
            label: this._t("duration"),
            icon: "mdi:timer-outline",
            step: 600,
            format: (v) => durationText(v),
            // The duration belongs to the program: the appliance takes it only once one is selected
            disabled: !d.program,
          }),
      d.running ? "" : this._delayControl(1800),
      this._hints(d),
      this._actions(d),
    ].join("");
  }

  _alerts(d) {
    const alerts = [];
    if (this.on("binary_sensor_foam_detection")) alerts.push(this._alert("warning", "mdi:chart-bubble", this._t("alert.foam")));
    for (const [key, type, icon, text] of [
      ["binary_sensor_idos_unit_defect", "error", "mdi:alert-circle-outline", "alert.idos_defect"],
      ["binary_sensor_idos_open_tray", "warning", "mdi:tray-alert", "alert.idos_tray"],
      ["binary_sensor_idos1_fill_level_poor", "warning", "mdi:bottle-tonic-outline", "alert.idos1_low"],
      ["binary_sensor_idos2_fill_level_poor", "warning", "mdi:bottle-tonic-outline", "alert.idos2_low"],
      ["binary_sensor_drum_clean_reminder", "info", "mdi:washing-machine-alert", "alert.drum_clean"],
    ]) {
      if (this.on(key)) alerts.push(this._alert(type, icon, this._t(text)));
    }
    if (this.on("binary_sensor_program_aborted")) alerts.push(this._alert("warning", "mdi:cancel", this._t("alert.aborted")));
    // Problems the fork reports from 2.0.0b7, when their entities are enabled
    if (this.on("binary_sensor_laundry_door_open")) alerts.push(this._alert("warning", "mdi:door-open", this._t("alert.close_door")));
    if (this.on("binary_sensor_supply_power_blacked_out")) alerts.push(this._alert("warning", "mdi:flash-off-outline", this._t("alert.power_outage")));
    if (this.on("binary_sensor_warm_water_absent")) alerts.push(this._alert("warning", "mdi:water-thermometer-outline", this._t("alert.warm_water")));
    const pump = ["locked_rotor", "max_torque"].map((part) => this.on(`binary_sensor_circulation_pump_${part}`));
    if (pump.some(Boolean)) {
      alerts.push(this._alert("error", "mdi:pump", this._t("alert.pump_blocked")));
    }
    if (d.op === "Error") alerts.push(this._alert("error", "mdi:alert-circle-outline", this._t("alert.error")));
    const reload = this.val("sensor_laundry_reload");
    if (reload?.startsWith("possible")) {
      if (d.op === "Run") alerts.push(this._alert("info", "mdi:tshirt-crew-outline", this._t("alert.reload")));
      if (d.op === "Pause") alerts.push(this._alert("info", "mdi:tshirt-crew-outline", this._t("alert.reload_now")));
    }
    return alerts.join("");
  }

  _badges(d) {
    const badges = [this._doorBadge(), this._loadRecommendationBadge(d)];
    if (this.numVal("sensor_laundry_load") > 0) {
      badges.push(
        this._badge("mdi:scale", this._fmtState(this.st("sensor_laundry_load")), {
          key: "sensor_laundry_load",
          label: this._t("laundry_load"),
        }),
      );
    }
    // With a spin speed select the stepper shows it already
    if (!d.collapsed && this.ok("sensor_laundry_spin_speed") && !this._changeable("select_laundry_spin_speed")) {
      badges.push(
        this._badge("mdi:rotate-right", this._spinBadgeText(), {
          key: "sensor_laundry_spin_speed",
          label: this._t("spin"),
        }),
      );
    }
    // What belongs to the running program comes before the forecast
    if (d.running) badges.push(...this._optionBadges());
    if (d.op === "Ready" || d.running) badges.push(...this._forecastBadges(d));
    if (!d.running) badges.push(...this._lastCycleBadges());
    return badges;
  }
}

class DryerCard extends CycleCard {
  static kind = "dryer";

  // Drying levels and refresher programs named by the card: not every version of the
  // integration translates them
  _optionLabel(key, option) {
    const group = { select_laundry_drying_target: "drying_targets", select_laundry_refresher: "refresher_values" }[key];
    const path = group && `${group}.${String(option).toLowerCase()}`;
    const own = path && this._t(path);
    return own && own !== path ? own : super._optionLabel(key, option);
  }

  _wrinkleText(option) {
    const minutes = String(option).match(/^min(\d+)$/);
    return minutes ? `${minutes[1]} min` : this._t("none");
  }

  // The spin speed of the wash before, which the dryer uses to estimate the time
  _spinText(option) {
    if (option === "off") return this._t("spin_off");
    const rpm = String(option).match(/^rpm(\d+)$/);
    return rpm ? this._t("rpm", { n: rpm[1] }) : this._optionLabel("select_laundry_spin_speed_before_drying", option);
  }

  // A program downloaded from the Home Connect app has a code the integration doesn't
  // know, so the program is unknown, but the dryer gives its time (fork issue #230)
  _derive() {
    const d = super._derive();
    // The same times the dial shows: a leftover estimate of a minute doesn't count
    const { remaining, expected } = this._times();
    if (!d.program && (d.op === "Ready" || d.running) && (remaining > 0 || expected)) d.programHint = this._t("app_program");
    return d;
  }

  // The cool-down has its own event, for when the phase doesn't tell
  _phase() {
    const phase = super._phase();
    if (!phase && this.on("binary_sensor_cool_down_phase_running")) return this._t("phase.CoolingDown");
    return phase;
  }

  // Like in the Home Connect app, the wrinkle guard is turned on and off, and when on it
  // lasts one of the durations the dryer offers
  _wrinkle() {
    const stateObj = this.st("select_laundry_wrinkle_guard");
    if (!stateObj || UNAVAILABLE.has(stateObj.state)) return null;
    const options = stateObj.attributes.options || [];
    const current = this._pendingVal(stateObj.entity_id) ?? stateObj.state;
    return { current, durations: stepOptions("select_laundry_wrinkle_guard", options), canTurnOff: options.includes("off") };
  }

  _wrinkleButton(d) {
    const wrinkle = this._wrinkle();
    if (!wrinkle?.canTurnOff || !wrinkle.durations.length || !this._changeable("select_laundry_wrinkle_guard")) return "";
    const on = wrinkle.current !== "off";
    return `
      <button class="ctrl opt ${on ? "active" : ""}" data-action="wrinkle-toggle" aria-pressed="${on}" ${d.blocked || this.locked("select_laundry_wrinkle_guard") ? "disabled" : ""}>
        <ha-icon icon="mdi:hanger"></ha-icon><span>${esc(this._t("wrinkle_guard"))}</span>
      </button>`;
  }

  _wrinkleDuration() {
    const wrinkle = this._wrinkle();
    if (!wrinkle || wrinkle.current === "off" || !this._changeable("select_laundry_wrinkle_guard")) return "";
    return this._optionStepper("select_laundry_wrinkle_guard", {
      label: this._t(wrinkle.canTurnOff ? "wrinkle_duration" : "wrinkle_guard"),
      icon: "mdi:timer-sand",
      format: (option) => this._wrinkleText(option),
      live: true,
    });
  }

  _onAction(action) {
    if (action !== "wrinkle-toggle") return super._onAction(action);
    const wrinkle = this._wrinkle();
    if (!wrinkle) return;
    if (wrinkle.current !== "off") {
      this._wrinkleLast = wrinkle.current;
      this._select("select_laundry_wrinkle_guard", "off");
      return;
    }
    // Back to the last duration, else 120 minutes as the appliance does
    const next = [this._wrinkleLast, "min120"].find((option) => wrinkle.durations.includes(option));
    this._select("select_laundry_wrinkle_guard", next ?? wrinkle.durations[Math.floor(wrinkle.durations.length / 2)]);
  }

  _controls(d) {
    const idle = !d.running;
    return [
      this._programSelect(d),
      idle ? this._selectRow("select_laundry_drying_target", { label: this._t("drying_target"), icon: "mdi:water-percent" }) : "",
      idle
        ? this._segmented("select_laundry_refresher", {
            label: this._t("refresher"),
            icon: "mdi:spray-bottle",
            format: (option) => this._optionLabel("select_laundry_refresher", option),
          })
        : "",
      idle
        ? this._optionStepper("select_laundry_spin_speed_before_drying", {
            label: this._t("wash_spin"),
            icon: "mdi:rotate-right",
            format: (option) => this._spinText(option),
          })
        : "",
      this._options(d, idle ? this._optionKeys() : this._liveOptionKeys(), [this._wrinkleButton(d)]),
      this._wrinkleDuration(),
      idle
        ? this._stepper("number_duration", {
            label: this._t("duration"),
            icon: "mdi:timer-outline",
            step: 600,
            format: (v) => durationText(v),
            // Time programs only, once one is selected
            disabled: !d.program,
          })
        : "",
      idle ? this._delayControl(1800) : "",
      this._hints(d),
      this._actions(d),
    ].join("");
  }

  _alerts(d) {
    const alerts = [];
    const add = (type, icon, text) => alerts.push(this._alert(type, icon, this._t(text)));
    const any = (...keys) => keys.some((key) => this.on(key));
    if (this.on("binary_sensor_evaporator_frozen")) add("error", "mdi:snowflake-alert", "alert.evaporator");
    if (this.on("binary_sensor_fatal_error_occurred") || d.op === "Error") add("error", "mdi:alert-circle-outline", "alert.error");
    if (this.on("binary_sensor_program_aborted")) add("warning", "mdi:cancel", "alert.aborted");
    if (this.on("binary_sensor_condensate_container_full")) add("warning", "mdi:cup-water", "alert.condensate");
    // The lint filter has an alert and, on newer dryers, a cleaning reminder: one is enough
    if (any("binary_sensor_lint_filter_full", "binary_sensor_clean_lint_filter")) add("warning", "mdi:air-filter", "alert.lint_filter");
    if (this.on("binary_sensor_clean_self_cleaning_module")) add("warning", "mdi:broom", "alert.self_cleaning");
    if (this.on("binary_sensor_easyclean_filter_reminder")) add("info", "mdi:filter-variant", "alert.easyclean");
    if (any("binary_sensor_refresher_level", "binary_sensor_refresher_container_empty")) add("info", "mdi:spray-bottle", "alert.refresher");
    if (this.on("binary_sensor_maintenance_reminder")) add("info", "mdi:wrench-outline", "alert.care_cycle");
    // Before the cool-down and the wrinkle guard: when the program ends the dial says it
    if (this.on("binary_sensor_drying_process_finished") && d.op !== "Finished") add("success", "mdi:check-circle-outline", "alert.drying_done");
    // No hint about adding laundry, unlike the washer: a dryer allows it for the whole program
    return alerts.join("");
  }

  _badges(d) {
    const badges = [this._doorBadge(), this._loadRecommendationBadge(d)];
    // Only while it's on, like the lock on the dryer's display
    if (this.on("switch_child_lock")) badges.push(this._badge("mdi:lock-outline", this._t("child_lock"), { key: "switch_child_lock" }));
    // While the program runs its drying level, the options turned on and the wrinkle guard stay
    // in sight, also when they can't change any more
    if (d.running) {
      const target = this.val("select_laundry_drying_target");
      if (this.ok("select_laundry_drying_target")) {
        badges.push(
          this._badge("mdi:water-percent", this._optionLabel("select_laundry_drying_target", target), {
            key: "select_laundry_drying_target",
          }),
        );
      }
      badges.push(...this._optionBadges());
      const wrinkle = this.val("select_laundry_wrinkle_guard");
      if (this.ok("select_laundry_wrinkle_guard") && wrinkle !== "off" && !this._changeable("select_laundry_wrinkle_guard")) {
        badges.push(
          this._badge("mdi:hanger", this._wrinkleText(wrinkle), {
            key: "select_laundry_wrinkle_guard",
            label: this._t("wrinkle_guard"),
          }),
        );
      }
    }
    if (d.op === "Ready" || d.running) badges.push(...this._forecastBadges(d));
    if (!d.running) badges.push(...this._lastCycleBadges());
    return badges;
  }
}

class DishwasherCard extends CycleCard {
  static kind = "dishwasher";

  _controls(d) {
    return [
      this._programSelect(d),
      this._options(d, d.running ? this._liveOptionKeys() : this._optionKeys()),
      d.running ? "" : this._delayControl(1800),
      this._hints(d),
      this._actions(d),
    ].join("");
  }

  _alerts(d) {
    const alerts = [];
    if (this.val("sensor_salt") === "empty") alerts.push(this._alert("warning", "mdi:shaker-outline", this._t("alert.salt")));
    if (this.val("sensor_rinse_aid") === "empty") alerts.push(this._alert("warning", "mdi:water-outline", this._t("alert.rinse_aid")));
    if (this.on("binary_sensor_program_aborted")) alerts.push(this._alert("warning", "mdi:cancel", this._t("alert.aborted")));
    const add = (type, icon, text) => alerts.push(this._alert(type, icon, this._t(text)));
    for (const [key, type, icon, text] of [
      ["binary_sensor_aqua_stop", "error", "mdi:water-alert", "alert.aqua_stop"],
      ["binary_sensor_drain_pump_blocked", "error", "mdi:pump", "alert.drain_blocked"],
      ["binary_sensor_draining_not_possible", "error", "mdi:pipe-disconnected", "alert.draining"],
      ["binary_sensor_low_water_pressure", "warning", "mdi:water-minus", "alert.water_pressure"],
      ["binary_sensor_low_voltage", "warning", "mdi:flash-alert-outline", "alert.low_voltage"],
      ["binary_sensor_waterheatercalcified", "warning", "mdi:water-boiler-alert", "alert.calcified"],
      ["binary_sensor_flexspray_error_blocked", "warning", "mdi:sprinkler-variant", "alert.arm_blocked"],
      ["binary_sensor_flexspray_error_spray_arm_not_mounted", "warning", "mdi:sprinkler-variant", "alert.arm_missing"],
      ["binary_sensor_flexspray_error_general", "warning", "mdi:sprinkler-variant", "alert.arm_error"],
    ]) {
      if (this.on(key)) add(type, icon, text);
    }
    // The reminder for both says the machine care one too
    if (this.on("binary_sensor_machinecareandfiltercleaningreminder")) {
      add("info", "mdi:wrench-outline", "alert.care_filter");
    } else if (this.on("binary_sensor_machinecarereminder")) {
      add("info", "mdi:wrench-outline", "alert.care");
    }
    if (this.on("binary_sensor_smartfiltercleaningreminder")) add("info", "mdi:filter-variant", "alert.smart_filter");
    if (this.on("binary_sensor_checkfiltersystem")) add("info", "mdi:filter-variant", "alert.check_filter");
    if (d.op === "Error") alerts.push(this._alert("error", "mdi:alert-circle-outline", this._t("alert.error")));
    return alerts.join("");
  }

  _supplyBadge(key, icon, label) {
    if (!this.ok(key)) return "";
    const value = this.val(key);
    const colors = { empty: "var(--error-color, #db4437)", nearly_empty: "var(--warning-color, #ffa600)", full: "var(--success-color, #43a047)" };
    return this._badge(icon, this._t(`supply.${value}`), { key, label, color: colors[value] });
  }

  _badges(d) {
    const badges = [
      this._doorBadge(),
      this._supplyBadge("sensor_salt", "mdi:shaker-outline", this._t("salt")),
      this._supplyBadge("sensor_rinse_aid", "mdi:water-outline", this._t("rinse_aid")),
    ];
    // The other options turned on stay in sight while the program runs
    if (d.running) badges.push(...this._optionBadges());
    if (d.op === "Ready" || d.running) badges.push(...this._forecastBadges(d));
    if (!d.running) badges.push(...this._lastCycleBadges());
    return badges;
  }
}

// ---------------------------------------------------------------------------
// Oven
// ---------------------------------------------------------------------------

// Seconds the minus and plus buttons change the duration by
const DURATION_STEP = 300;

class OvenCard extends HomeConnectCard {
  static kind = "oven";

  _programGroup(d) {
    return d.program ? programInfo(d.program).group : null;
  }

  _setpoint() {
    const stateObj = this.st("number_oven_setpoint_temperature");
    if (!stateObj || UNAVAILABLE.has(stateObj.state)) return null;
    const pending = this._pendingVal(stateObj.entity_id);
    return {
      value: pending ?? Number(stateObj.state),
      pending: pending !== undefined,
      min: stateObj.attributes.min ?? 30,
      max: stateObj.attributes.max ?? 300,
      unit: stateObj.attributes.unit_of_measurement || "°C",
    };
  }

  // What the program has left and has done. A microwave doesn't count them: it leaves the time
  // left at the duration and the elapsed time at 0 and only moves the progress, so the card
  // works them out from the progress.
  _times(d) {
    const progressObj = this.st("sensor_program_progress");
    const progress = this.numVal("sensor_program_progress");
    let remaining = toSeconds(this.st("sensor_remaining_program_time"));
    let elapsed = toSeconds(this.st("sensor_elapsed_program_time"));
    const duration = toSeconds(this.st("number_duration"));
    const counted =
      d.running && progress > 0 && remaining > 0 && duration > 0 && !Math.round(elapsed ?? 0) && Math.round(remaining) === Math.round(duration);
    if (counted) {
      remaining = duration * (1 - Math.min(100, progress) / 100);
      if (d.op === "Run") {
        // On from the last step of the progress, but not past the next one
        const next = duration * (1 - Math.min(100, progress + 1) / 100);
        remaining = Math.max(next, remaining - secondsSince(progressObj.last_updated));
        this._ticking = true;
      }
      elapsed = duration - remaining;
    }
    return { remaining, elapsed, progress };
  }

  // While a heating mode runs, the duration counts from its start: 20 min with 5 gone by leave
  // 15. Some ovens may report the time left there instead, so the card lets you change it only
  // after seeing that the time gone by agrees with it.
  _canExtend(d) {
    const heating = ["Run", "Pause"].includes(d.op) && this._programGroup(d) === "heatingmode";
    if (!heating || !this.ok("number_duration") || this.locked("number_duration")) return false;
    const device = this._config.device_id;
    if (this._fromStart !== device) {
      const elapsed = toSeconds(this.st("sensor_elapsed_program_time"));
      const remaining = toSeconds(this.st("sensor_remaining_program_time"));
      const gone = toSeconds(this.st("number_duration")) - remaining;
      // They don't change at the same moment, so some difference is fine
      if (remaining > 0 && elapsed >= 5 && Math.abs(gone - elapsed) <= elapsed / 4) this._fromStart = device;
    }
    return this._fromStart === device;
  }

  // A running program can't get shorter than the time gone by, plus a minute to be safe
  _lowest(key) {
    const lowest = super._lowest(key);
    if (key !== "number_duration" || !this._d.running) return lowest;
    const elapsed = toSeconds(this.st("sensor_elapsed_program_time")) ?? 0;
    return Math.max(lowest, Math.ceil((elapsed + 60) / DURATION_STEP) * DURATION_STEP);
  }

  _hero(d) {
    const group = this._programGroup(d);
    if (group === "microwave") return this._microwaveHero(d);
    const current = this.numVal("sensor_oven_current_temperature");
    const setpoint = this._setpoint();
    const { remaining } = this._times(d);
    const editable = setpoint && !["cleaning", "dish_automatic"].includes(group);

    let sub = "";
    if (d.op === "DelayedStart") sub = `${this._t("starts_in")} ${durationText(toSeconds(this.st("sensor_start_in")))}`;
    else if (d.running && remaining) sub = this._t("ends_at", { t: this._clock(remaining) });
    else if (d.running && setpoint && current != null && current < setpoint.value - 10) sub = this._t("preheating");

    const stats = d.running ? this._stats(d) : "";
    if (!editable) {
      return (
        dial({
          pct: current != null ? (current - 30) / 270 : 0,
          color: d.off ? "var(--inactive)" : undefined,
          label: esc(this._t("temperature")),
          big: current != null ? this._num(current, 0) : "-",
          unit: "°C",
          sub: esc(sub),
        }) + stats
      );
    }
    const range = setpoint.max - setpoint.min;
    const fixed = d.blocked || this.locked("number_oven_setpoint_temperature");
    const minus = setpoint.value <= setpoint.min || fixed;
    const plus = setpoint.value >= setpoint.max || fixed;
    return `
      ${dial({
        pct: (setpoint.value - setpoint.min) / range,
        color: d.off ? "var(--inactive)" : undefined,
        knob: true,
        marker: current != null ? (current - setpoint.min) / range : null,
        label: current != null ? esc(this._t("current", { v: `${this._num(current, 0)} ${setpoint.unit}` })) : "",
        big: this._num(setpoint.value, 0),
        unit: esc(setpoint.unit),
        sub: esc(sub),
        gap: `
          <button class="round-btn" data-action="step" data-key="number_oven_setpoint_temperature" data-delta="-5" ${minus ? "disabled" : ""} aria-label="-5">
            <ha-icon icon="mdi:minus"></ha-icon></button>
          <button class="round-btn" data-action="step" data-key="number_oven_setpoint_temperature" data-delta="5" ${plus ? "disabled" : ""} aria-label="+5">
            <ha-icon icon="mdi:plus"></ha-icon></button>`,
      }).replace('class="big"', `class="big ${setpoint.pending ? "pending" : ""}"`)}
      ${stats}`;
  }

  // With the microwave the time is what counts: the duration before the start, then what is left
  _microwaveHero(d) {
    if (d.running) {
      const { remaining, progress } = this._times(d);
      const time = clockDuration(remaining);
      let sub = "";
      if (d.op === "DelayedStart") sub = `${this._t("starts_in")} ${durationText(toSeconds(this.st("sensor_start_in")))}`;
      else if (d.op === "Pause") sub = this._t("op.Pause");
      else if (remaining) sub = this._t("ends_at", { t: this._clock(remaining) });
      return dial({
        pct: (progress ?? 0) / 100,
        color: d.op === "Pause" ? "var(--inactive)" : "var(--accent)",
        label: esc(this._t("remaining")),
        big: time ? time.value : "-",
        unit: time ? time.unit : "",
        sub: esc(sub),
      });
    }
    const stateObj = this.st("number_duration");
    if (!stateObj || UNAVAILABLE.has(stateObj.state)) return dial({ label: esc(this._t("duration")), big: "-" });
    const pending = this._pendingVal(stateObj.entity_id);
    const value = pending ?? Number(stateObj.state);
    const time = clockDuration(value);
    const fixed = d.blocked || this.locked("number_duration");
    const minus = value <= 10 || fixed;
    const plus = value >= (stateObj.attributes.max ?? 1800) || fixed;
    return dial({
      // Most microwave programs stop at 30 minutes
      pct: value / 1800,
      color: d.off ? "var(--inactive)" : undefined,
      knob: true,
      label: esc(this._t("duration")),
      big: time.value,
      unit: time.unit,
      gap: `
          <button class="round-btn" data-action="step" data-key="number_duration" data-delta="${-microwaveStep(value, -1)}" ${minus ? "disabled" : ""} aria-label="-">
            <ha-icon icon="mdi:minus"></ha-icon></button>
          <button class="round-btn" data-action="step" data-key="number_duration" data-delta="${microwaveStep(value, 1)}" ${plus ? "disabled" : ""} aria-label="+">
            <ha-icon icon="mdi:plus"></ha-icon></button>`,
    }).replace('class="big"', `class="big ${pending !== undefined ? "pending" : ""}"`);
  }

  _stats(d) {
    const { elapsed, remaining } = this._times(d);
    const cells = [
      [this._t("elapsed"), elapsed != null ? durationText(elapsed) : "-"],
      [this._t("remaining"), remaining ? durationText(remaining) : "-"],
      [this._t("end"), remaining ? this._clock(remaining) : "-"],
    ];
    return `<div class="stats">${cells
      .map(([label, value]) => `<div><div class="stat-label">${esc(label)}</div><div class="stat-value">${esc(value)}</div></div>`)
      .join("")}</div>`;
  }

  _compactHero(d) {
    if (this._programGroup(d) === "microwave") {
      const { remaining, progress } = this._times(d);
      const duration = this.st("number_duration");
      const pending = duration ? this._pendingVal(duration.entity_id) : undefined;
      const time = clockDuration(d.running ? remaining : (pending ?? toSeconds(duration)));
      const right = d.running && remaining ? this._t("ends_at", { t: this._clock(remaining) }) : "";
      const bar = d.running && progress != null ? `<div class="bar"><div style="width:${clamp(progress, 0, 100)}%"></div></div>` : "";
      return `
      <div class="compact">
        <div class="compact-line"><span class="strong">${esc(time ? `${time.value} ${time.unit}` : "")}</span><span class="muted">${esc(right)}</span></div>
        ${bar}
      </div>`;
    }
    const current = this.numVal("sensor_oven_current_temperature");
    const setpoint = this._setpoint();
    const { remaining, progress } = this._times(d);
    const temps = [current != null ? `${this._num(current, 0)} °C` : null, setpoint ? `${this._num(setpoint.value, 0)} °C` : null]
      .filter(Boolean)
      .join(" → ");
    const right = d.running && remaining ? this._t("ends_at", { t: this._clock(remaining) }) : "";
    const bar = d.running && progress != null ? `<div class="bar"><div style="width:${clamp(progress, 0, 100)}%"></div></div>` : "";
    return `
      <div class="compact">
        <div class="compact-line"><span class="strong">${esc(temps)}</span><span class="muted">${esc(right)}</span></div>
        ${bar}
      </div>`;
  }

  _controls(d) {
    const group = this._programGroup(d);
    const idle = !d.running;
    const parts = [this._programSelect(d)];
    if (idle) {
      if (this._config.hide_hero && this._setpoint() && !["cleaning", "dish_automatic", "microwave"].includes(group)) {
        parts.push(
          this._stepper("number_oven_setpoint_temperature", {
            label: this._t("temperature"),
            icon: "mdi:thermometer",
            step: 5,
            format: (v) => `${this._num(v, 0)} °C`,
          }),
        );
      }
      if (group === "dish_automatic") {
        parts.push(
          this._stepper("number_oven_weight", {
            label: this._t("weight"),
            icon: "mdi:scale",
            step: 100,
            format: (v) => `${this._num(v, 0)} g`,
          }),
        );
      }
      if (group?.startsWith("dish_")) {
        parts.push(this._segmented("select_oven_level", { label: this._t("level"), format: (o) => o.replace(/^level0*/, "") }));
      }
      if (d.program?.endsWith("pyrolysis")) {
        parts.push(
          this._segmented("select_pyrolysis_level", {
            label: this._t("pyrolysis_level"),
            format: (o) => o.replace(/^level0*/, ""),
          }),
        );
      }
      if (group === "microwave") {
        // In the dial, unless the card is compact
        if (this._config.hide_hero) {
          parts.push(
            this._stepper("number_duration", {
              label: this._t("duration"),
              icon: "mdi:timer-outline",
              step: microwaveStep,
              min: 10,
              format: (v) => {
                const time = clockDuration(v);
                return `${time.value} ${time.unit}`;
              },
            }),
          );
        }
      } else if (!["cleaning", "dish_automatic"].includes(group)) {
        parts.push(
          this._stepper("number_duration", {
            label: this._t("duration"),
            icon: "mdi:timer-outline",
            step: DURATION_STEP,
            min: 0,
            format: (v) => (v > 60 ? durationText(v) : this._t("none")),
            // The duration belongs to the program: the appliance takes it only once one is selected
            disabled: !d.program,
          }),
        );
      }
      // Offered by the programs that cook by core temperature, with the probe plugged in
      if (this.val("binary_sensor_oven_meatprobe_plugged") !== "off") {
        parts.push(
          this._optionStepper("select_oven_meat_probe_temperature", {
            label: this._t("probe_target"),
            icon: "mdi:thermometer-probe",
          }),
        );
      }
      parts.push(this._delayControl(900));
    } else if (this._canExtend(d)) {
      parts.push(
        this._stepper("number_duration", {
          label: this._t("duration"),
          icon: "mdi:timer-outline",
          step: DURATION_STEP,
          min: this._lowest("number_duration"),
          format: durationText,
        }),
      );
    }
    parts.push(this._kitchenTimerRow(d), this._options(d), this._hints(d), this._actions(d));
    return parts.join("");
  }

  // A kitchen timer still running when the oven is off
  _offBody(d) {
    return (d.offline ? "" : this._kitchenTimerRow(d, { idle: false })) + super._offBody(d);
  }

  _alerts(d) {
    const alerts = [];
    const add = (key, type, icon, text) => {
      if (this.on(key)) alerts.push(this._alert(type, icon, text));
    };
    add("binary_sensor_oven_cavity_temperature_too_high", "error", "mdi:thermometer-alert", this._t("alert.temp_high"));
    add("binary_sensor_oven_insert_food_now", "info", "mdi:food", this._t("alert.insert_food"));
    add("binary_sensor_oven_turn_food_now", "info", "mdi:rotate-3d-variant", this._t("alert.turn_food"));
    add("binary_sensor_oven_open_door", "info", "mdi:door-open", this._t("alert.open_door"));
    add("binary_sensor_oven_close_door", "info", "mdi:door-closed", this._t("alert.close_door"));
    // Ovens such as the Gaggenau BO470112 report one preheat event instead of one per cavity
    const preheatKeys = ["binary_sensor_oven_regular_preheat_finished", "binary_sensor_oven_fast_preheat_finished", "binary_sensor_oven_preheat_finished"];
    if (preheatKeys.some((key) => this.on(key))) {
      alerts.push(this._alert("success", "mdi:thermometer-check", this._t("alert.preheat_done")));
    }
    add("binary_sensor_oven_program_finished", "success", "mdi:check-circle-outline", this._t("alert.finished"));
    add("binary_sensor_oven_program_aborted", "warning", "mdi:cancel", this._t("alert.aborted"));
    add("binary_sensor_program_aborted", "warning", "mdi:cancel", this._t("alert.aborted"));
    add("binary_sensor_oven_alarm_clock_elapsed", "success", "mdi:timer-sand-complete", this._t("alert.timer_done"));
    add("binary_sensor_alarm_clock_elapsed", "success", "mdi:timer-sand-complete", this._t("alert.timer_done"));
    if (this.val("sensor_confirm_action_at_appliance") === "confirm_action_at_appliance") {
      alerts.push(this._alert("info", "mdi:gesture-tap-button", this._t("alert.confirm")));
    }
    if (d.op === "Error") alerts.push(this._alert("error", "mdi:alert-circle-outline", this._t("alert.error")));
    return [...new Set(alerts)].join("");
  }

  // The meat probe while it's plugged in, with the target while a program heads for it
  _probeBadge(d) {
    const key = "sensor_oven_current_meatprobe_temperature";
    const current = this.numVal(key);
    if (current == null || this.val("binary_sensor_oven_meatprobe_plugged") === "off") return "";
    const select = this.st("select_oven_meat_probe_temperature");
    const target = d.running && select && !UNAVAILABLE.has(select.state) && select.state !== "off" ? ` → ${this._fmtState(select)}` : "";
    const unit = this.st(key).attributes.unit_of_measurement || "°C";
    return this._badge("mdi:thermometer-probe", `${this._num(current, 0)} ${unit}${target}`, { key, label: this._t("probe") });
  }

  _badges(d) {
    const badges = [this._doorBadge(), this._probeBadge(d)];
    if (d.collapsed && this.ok("sensor_oven_current_temperature")) {
      const current = this.numVal("sensor_oven_current_temperature");
      badges.push(
        this._badge("mdi:thermometer", `${this._num(current, 0)} °C`, {
          key: "sensor_oven_current_temperature",
          color: current > 50 ? "var(--accent)" : undefined,
        }),
      );
    }
    return badges;
  }
}

// ---------------------------------------------------------------------------
// Induction hob
// ---------------------------------------------------------------------------

class HobCard extends HomeConnectCard {
  static kind = "hob";

  getCardSize() {
    return 6;
  }

  _zone(id) {
    const entities = this._zoneEntities[id] || {};
    const stateOf = (part) => (entities[part] ? this._hass.states[entities[part].id] : undefined);
    const known = (stateObj) => stateObj && !UNAVAILABLE.has(stateObj.state);
    const stateObj = stateOf("state");
    const state = known(stateObj) ? stateObj.state.toLowerCase() : undefined;
    const levelObj = stateOf("level");
    const level = known(levelObj) ? normalizeLevel(levelObj.state) : null;
    const remaining = toSeconds(stateOf("remaining"));
    const residual = stateOf("residual")?.state === "on" || state === "residuelheat";
    const active = state === "active" || (level && level !== "Off");
    let mode = "off";
    if (active) mode = "active";
    else if (residual) mode = "residual";
    else if (state === "notselectable") mode = "unselectable";
    const zone = HOB_ZONES.find((z) => z.id === id);
    return { id, name: zone.name, mode, level, remaining, entities };
  }

  _zones() {
    return HOB_ZONES.filter((z) => this._zoneEntities[z.id]?.state || this._zoneEntities[z.id]?.level).map((z) =>
      this._zone(z.id),
    );
  }

  _levelText(level) {
    if (!level || level === "Off") return "0";
    if (level === "KeepWarm") return this._t("keep_warm");
    if (level === "Boost1") return "P";
    if (level === "Boost2") return "P+";
    return this._num(hobLevelNumber(level), 1);
  }

  _levelStrength(level) {
    if (level === "Boost1" || level === "Boost2") return 1;
    if (level === "KeepWarm") return 0.05;
    return clamp((hobLevelNumber(level) ?? 0) / 9, 0, 1);
  }

  _hobMap() {
    const zones = this._zones();
    if (!zones.length) return "";
    const byId = Object.fromEntries(zones.map((z) => [z.id, z]));
    const lit = (id) => byId[id] && ["active", "residual"].includes(byId[id].mode);
    const rightFlex = !!byId["340"];
    // 80 and 90 cm hobs have a large zone in the middle. The Bosch PXV875DV1E gives the size
    // and position of each zone: drawn at 4 px per cm, with the front at the bottom. With a
    // flex zone on both sides, like the Neff T69YYV4C0, the middle zone sits between them.
    const wide = !!byId["500"];
    const leftFlex = !!byId["120"];
    const layout = wide
      ? {
          // 10 px between the two halves of a flex zone, like on 60 cm hobs
          "200": leftFlex ? { rect: [21, 12, 84, 75] } : { circle: [61, 49, 30] },
          "100": leftFlex ? { rect: [21, 97, 84, 75] } : { circle: [61, 139, 36] },
          "120": { rect: [21, 12, 84, 160] },
          "500": { circle: [leftFlex ? 162 : 150, 80, 48] },
          "300": rightFlex ? { rect: [218, 12, 84, 75] } : { circle: [260, 52, 38] },
          "400": rightFlex ? { rect: [218, 97, 84, 75] } : { circle: [260, 133, 40] },
          "340": { rect: [218, 12, 84, 160] },
        }
      : {
          "200": { rect: [20, 20, 140, 80] },
          "100": { rect: [20, 110, 140, 80] },
          "120": { rect: [20, 20, 140, 170] },
          // Round zones centered on the right column, one above the other
          "300": rightFlex ? { rect: [180, 20, 140, 80] } : { circle: [250, 58, 38] },
          "400": rightFlex ? { rect: [180, 110, 140, 80] } : { circle: [250, 148, 44] },
          "340": { rect: [180, 20, 140, 170] },
        };
    const [width, height] = wide ? [324, 190] : [340, 210];
    const hidden = new Set();
    if (lit("120")) hidden.add("100").add("200");
    else hidden.add("120");
    if (lit("340")) hidden.add("300").add("400");
    else hidden.add("340");

    const shapes = zones
      .filter((z) => !hidden.has(z.id) && layout[z.id])
      .map((z) => {
        const shape = layout[z.id];
        let cx;
        let cy;
        let svg;
        const strength = z.mode === "active" ? this._levelStrength(z.level) : 0;
        // Strong enough at every level for the white level on top, stronger as the level goes up
        const fill = z.mode === "active" ? `fill-opacity:${Math.max(0.62, 0.28 + strength * 0.6).toFixed(2)}` : "";
        if (shape.rect) {
          const [x, y, w, h] = shape.rect;
          cx = x + w / 2;
          cy = y + h / 2;
          svg = `<rect class="shape" x="${x}" y="${y}" width="${w}" height="${h}" rx="16" style="${fill}"></rect>`;
        } else {
          const [x, y, r] = shape.circle;
          cx = x;
          cy = y;
          svg = `<circle class="shape" cx="${x}" cy="${y}" r="${r}" style="${fill}"></circle>`;
        }
        const name = this._t(`zones.${z.name}`);
        // Smaller in the small round zones of 80 cm hobs: the level fits the zone
        const size = shape.circle ? Math.min(30, Math.round(shape.circle[2] * 0.8)) : 30;
        const fontSize = size < 30 ? `font-size:${size}px;` : "";
        let label = "";
        if (z.mode === "active") {
          const text = this._levelText(z.level);
          const color = "#fff";
          const timer = z.remaining > 0 ? durationText(z.remaining) : "";
          label = `
            <text class="lvl ${text.length > 3 ? "small" : ""}" x="${cx}" y="${timer ? cy - 8 : cy}" dy="0.355em" style="${text.length > 3 ? "" : fontSize}fill:${color}">${esc(text)}</text>
            ${timer ? `<text class="tmr" x="${cx}" y="${cy + 20}" dy="0.355em" style="fill:${color}">${esc(timer)}</text>` : ""}`;
        } else if (z.mode === "residual") {
          label = `<text class="lvl" x="${cx}" y="${cy}" dy="0.355em"${fontSize ? ` style="${fontSize}"` : ""}>H</text>`;
        }
        const desc = `${name}: ${this._t(`zone_mode.${z.mode}`)}${z.mode === "active" ? ` ${this._levelText(z.level)}` : ""}`;
        return `
          <g class="zone ${z.mode}" data-action="zone" data-zone="${esc(z.id)}" role="button" tabindex="0" aria-label="${esc(desc)}">
            <title>${esc(desc)}</title>${svg}${label}
          </g>`;
      })
      .join("");

    const anyLit = zones.some((z) => z.mode === "active" || z.mode === "residual");
    return `
      <svg class="hob" viewBox="0 0 ${width} ${height}" role="group">
        <rect class="glass" x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="18"></rect>
        ${shapes}
      </svg>
      ${anyLit ? "" : `<div class="hob-off">${esc(this._t("zones_all_off"))}</div>`}`;
  }

  _offBody(d) {
    if (d.offline) return super._offBody(d);
    // The same Turn on button as the other cards, below the map, after a kitchen timer still running
    return this._hobMap() + this._kitchenTimerRow(d, { idle: false }) + super._offBody(d);
  }

  _body(d) {
    return [
      this._hobMap(),
      `<div class="controls">${this._kitchenTimerRow(d)}${this._options(d, ["switch_child_lock"])}${this._hints(d, { start: false })}${d.off ? this._powerOn() : ""}</div>`,
    ].join("");
  }

  _alerts(d) {
    const alerts = [];
    if (this.val("sensor_confirm_action_at_appliance") === "confirm_action_at_appliance") {
      alerts.push(this._alert("info", "mdi:gesture-tap-button", this._t("alert.confirm")));
    }
    // Problems the fork reports from 2.0.0b7, when their entities are enabled
    const problems = [
      ["binary_sensor_cooking_appliance_overheated", "error", "mdi:thermometer-alert", "alert.hob_overheated"],
      ["binary_sensor_hob_iabo_temperature_too_high", "error", "mdi:thermometer-alert", "alert.hob_electronics_hot"],
      ["binary_sensor_hob_operating_time_limit_reached", "info", "mdi:timer-off-outline", "alert.hob_time_limit"],
      ["binary_sensor_hob_operating_voltage_error", "error", "mdi:flash-alert-outline", "alert.hob_voltage"],
    ];
    for (const [key, type, icon, text] of problems) {
      if (this.on(key)) alerts.push(this._alert(type, icon, this._t(text)));
    }
    if (this.on("binary_sensor_alarm_clock_elapsed")) {
      alerts.push(this._alert("success", "mdi:timer-sand-complete", this._t("alert.timer_done")));
    }
    if (d.op === "Error") alerts.push(this._alert("error", "mdi:alert-circle-outline", this._t("alert.error")));
    return alerts.join("");
  }

  _badges() {
    return this._zones()
      .filter((z) => z.mode === "active" || z.mode === "residual")
      .map((z) => {
        const name = this._t(`zones.${z.name}`);
        if (z.mode === "residual") {
          return this._badge("mdi:heat-wave", this._t("zone_mode.residual"), {
            entity: (z.entities.residual || z.entities.state)?.id,
            label: name,
            color: "var(--amber-color, #ffc107)",
          });
        }
        const timer = z.remaining > 0 ? ` · ${durationText(z.remaining)}` : "";
        return this._badge("mdi:fire", `${this._levelText(z.level)}${timer}`, {
          entity: (z.entities.level || z.entities.state)?.id,
          label: name,
          color: "var(--accent)",
        });
      });
  }

  _onAction(action, el) {
    if (action === "zone") {
      const zone = this._zone(el.dataset.zone);
      this._draft = {
        id: zone.id,
        level: zone.mode === "active" && zone.level !== "Off" ? zone.level : "50",
        timer: zone.remaining > 0 ? Math.round(zone.remaining / 60) * 60 : 0,
      };
      this._openSheet({ type: "zone" });
    } else if (action === "zone-level") {
      this._draft.level = el.dataset.level;
      this._renderSheet();
    } else if (action === "zone-timer") {
      this._draft.timer = clamp(this._draft.timer + Number(el.dataset.delta), 0, 99 * 60);
      this._renderSheet();
    } else if (action === "zone-start" || action === "zone-stop") {
      const zone = HOB_ZONES.find((z) => z.id === this._draft.id);
      this._call(DOMAIN, "start_hob_program", {
        device_id: this._config.device_id,
        zone: zone.name,
        power_level: action === "zone-stop" ? 0 : hobLevelIndex(this._draft.level),
        duration: action === "zone-stop" ? 0 : this._draft.timer,
      });
      this._dialog.close();
    }
  }

  _sheetHead() {
    if (this._sheet.type !== "zone") return super._sheetHead();
    const zone = HOB_ZONES.find((z) => z.id === this._draft.id);
    return `
      <div class="sheet-head">
        <div class="sheet-title">${esc(this._t(`zones.${zone.name}`))}</div>
        <button class="icon-btn" data-action="close" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button>
      </div>`;
  }

  // Zone control relies on a service that not every version of the integration provides
  _canControlZones() {
    return !!this._hass.services?.[DOMAIN]?.start_hob_program;
  }

  _sheetBody() {
    if (this._sheet.type !== "zone") return super._sheetBody();
    const zone = this._zone(this._draft.id);
    const status =
      zone.mode === "active"
        ? `<div class="big">${esc(this._levelText(zone.level))}</div>
           <span class="muted">${esc(this._t("zone_mode.active"))}${zone.remaining > 0 ? ` · ${esc(durationText(zone.remaining))}` : ""}</span>`
        : `<span class="muted">${esc(this._t(`zone_mode.${zone.mode}`))}</span>`;
    const levels = HOB_LEVELS.map(
      (level) => `
      <button class="${level === this._draft.level ? "sel" : ""}" data-action="zone-level" data-level="${level}"
        aria-pressed="${level === this._draft.level}">${esc(this._levelText(level))}</button>`,
    ).join("");
    const timer = this._draft.timer;
    const disabled = this._d.remoteControlOff || this._d.offline;
    if (!this._canControlZones()) {
      return `
        <div class="sheet-body">
          <div class="zone-hero">${status}</div>
          <div class="note">${esc(this._t("zone_unsupported"))}</div>
        </div>`;
    }
    return `
      <div class="sheet-body">
        <div class="zone-hero">${status}</div>
        <div class="section-label">${esc(this._t("power_level"))}</div>
        <div class="levels">${levels}</div>
        <div class="row">
          <div class="row-label"><ha-icon icon="mdi:timer-outline"></ha-icon><span>${esc(this._t("timer"))}</span></div>
          <div class="stepper">
            <button data-action="zone-timer" data-delta="-60" ${timer <= 0 ? "disabled" : ""} aria-label="-"><ha-icon icon="mdi:minus"></ha-icon></button>
            <span class="num">${timer > 0 ? esc(durationText(timer)) : esc(this._t("none"))}</span>
            <button data-action="zone-timer" data-delta="60" aria-label="+"><ha-icon icon="mdi:plus"></ha-icon></button>
          </div>
        </div>
        <div class="actions">
          <button class="ctrl" data-action="zone-stop" ${disabled || zone.mode !== "active" ? "disabled" : ""}>
            <ha-icon icon="mdi:power"></ha-icon><span>${esc(this._t("zone_stop"))}</span></button>
          <button class="ctrl primary" data-action="zone-start" ${disabled ? "disabled" : ""}>
            <ha-icon icon="mdi:fire"></ha-icon><span>${esc(this._t("zone_start"))}</span></button>
        </div>
        <div class="note">${esc(this._t("zone_note"))}</div>
      </div>`;
  }
}

// ---------------------------------------------------------------------------
// Hood
// ---------------------------------------------------------------------------

// Hood programs other than Venting, which the speeds already start
const HOOD_PROGRAM_ICONS = {
  hood_delayedshutoff: "mdi:fan-clock",
  hood_interval: "mdi:fan-auto",
  hood_automatic: "mdi:fan-auto",
};

class HoodCard extends HomeConnectCard {
  static kind = "hood";

  getCardSize() {
    return 5;
  }

  // The fan reports a percentage: its step gives the number of speeds, 20 % for a hood
  // with three normal and two intensive ones. The card numbers them, as it can't tell
  // which are intensive.
  _fan() {
    const stateObj = this.st("fan_hood");
    if (!stateObj || UNAVAILABLE.has(stateObj.state)) return null;
    const step = Number(stateObj.attributes.percentage_step) || 100 / 3;
    const count = Math.max(1, Math.round(100 / step));
    let pct = stateObj.state === "on" ? Number(stateObj.attributes.percentage) || 0 : 0;
    const pending = this._fanPending;
    if (pending && (pending.pct === pct || Date.now() - pending.time > 8000)) this._fanPending = null;
    else if (pending) pct = pending.pct;
    const speed = pct > 0 ? clamp(Math.round((pct * count) / 100), 1, count) : 0;
    const presets = stateObj.attributes.preset_modes || [];
    const preset = this._pendingVal(`${stateObj.entity_id}#preset`) ?? stateObj.attributes.preset_mode;
    return { id: stateObj.entity_id, count, speed, presets, boost: presets.includes("Boost") ? preset === "Boost" : null };
  }

  // The program the hood runs, other than Venting
  _timedProgram(d) {
    const pending = this._pendingVal(this.eid("select_program"));
    const program = pending ?? (d.running ? d.program : null);
    if (!program) return null;
    const id = programInfo(program).id;
    return id === "hood_venting" ? null : { key: program, id };
  }

  _lightOn() {
    return ["light_cooking_lighting", "light_cooking_ambient_lighting"].some(
      (key) => (this._pendingVal(this.eid(key)) ?? this.val(key)) === "on",
    );
  }

  _statusText(d) {
    if (d.offline) return this._t("offline");
    const fan = this._fan();
    const timed = this._timedProgram(d);
    const parts = [];
    if (timed) parts.push(this._programLabel(timed.key));
    if (fan?.speed) parts.push(this._t("hood.speed", { n: fan.speed }));
    if (!parts.length) parts.push(this._lightOn() ? this._t("hood.light_on") : this._t("off"));
    return parts.join(" · ");
  }

  // The light works with the fan off too: the controls stay when the hood is off
  _offBody(d) {
    return d.offline ? super._offBody(d) : this._body(d);
  }

  _body(d) {
    return `<div class="controls">${[this._timer(d), this._speeds(), this._programChips(d), this._lightRows(), this._settingChips(d)].join("")}</div>`;
  }

  // Delayed shut-off: when the fan stops. Interval: how long it runs and pauses.
  _timer(d) {
    const timed = this._timedProgram(d);
    if (!timed) return "";
    let right = "";
    let bar = "";
    if (timed.id === "hood_interval") {
      const seconds = (key) => toSeconds(this.st(`sensor_${key}`)) ?? toSeconds(this.st(`number_hood_${key.replace("_time", "")}`));
      const on = seconds("interval_time_on");
      const off = seconds("interval_time_off");
      if (on && off) right = this._t("hood.interval_times", { on: durationText(on), off: durationText(off) });
    } else {
      const remaining = toSeconds(this.st("sensor_remaining_program_time"));
      const progress = this.numVal("sensor_program_progress");
      if (remaining) right = this._t("hood.stops_at", { t: this._clock(remaining) });
      if (progress != null) bar = `<div class="bar"><div style="width:${clamp(progress, 0, 100)}%"></div></div>`;
    }
    return `
      <div class="compact">
        <div class="compact-line"><span class="strong">${esc(this._programLabel(timed.key))}</span><span class="muted">${esc(right)}</span></div>
        ${bar}
      </div>`;
  }

  _speeds() {
    const fan = this._fan();
    if (!fan) return "";
    const buttons = Array.from({ length: fan.count + 1 }, (_, n) => {
      const label = n === 0 ? this._t("off") : this._t("hood.speed", { n });
      const content = n === 0 ? '<ha-icon icon="mdi:fan-off"></ha-icon>' : n;
      return `<button class="${n === fan.speed ? "sel" : ""}" data-action="fan-speed" data-speed="${n}" aria-pressed="${n === fan.speed}"
        title="${esc(label)}" aria-label="${esc(label)}">${content}</button>`;
    });
    return `<div class="speeds" role="group" aria-label="${esc(this._t("hood.speeds"))}" style="--count:${fan.count + 1}">${buttons.join("")}</div>`;
  }

  // Programs that run on a timer, as buttons: picking one starts it
  _programChips(d) {
    const timed = this._timedProgram(d);
    const programs = (this.st("select_program")?.attributes.options || [])
      .filter((option) => programInfo(option).id !== "hood_venting")
      .map((option) => {
        const id = programInfo(option).id;
        const active = timed?.key === option;
        return `
          <button class="ctrl opt ${active ? "active" : ""}" data-action="hood-program" data-option="${esc(option)}" aria-pressed="${active}">
            <ha-icon icon="${esc(HOOD_PROGRAM_ICONS[id] || "mdi:fan")}"></ha-icon><span>${esc(this._programLabel(option))}</span>
          </button>`;
      });
    return programs.length ? `<div class="options">${programs.join("")}</div>` : "";
  }

  // Silence mode and Boost, below the lights
  _settingChips(d) {
    // The fork has Boost as a preset of the fan, the original integration as a switch
    const fan = this._fan();
    const boost = [];
    if (fan?.boost != null && !this.eid("switch_hood_boost")) {
      const meta = OPTION_META.switch_hood_boost;
      boost.push(`
          <button class="ctrl opt ${fan.boost ? "active" : ""}" data-action="fan-boost" aria-pressed="${fan.boost}">
            <ha-icon icon="${esc(meta.icon)}"></ha-icon><span>${esc(meta[this._lang] || meta.en)}</span>
          </button>`);
    }
    const keys = ["switch_hood_silence_mode", "switch_hood_boost"].filter((key) => this.eid(key));
    const html = this._options(d, keys);
    if (!boost.length) return html;
    return html ? html.replace(/<\/div>$/, `${boost.join("")}</div>`) : `<div class="options">${boost.join("")}</div>`;
  }

  _alerts() {
    const alerts = [];
    if (this.numVal("sensor_grease_filter_saturation") >= 100) {
      alerts.push(this._alert("warning", "mdi:air-filter", this._t("hood.clean_grease_filter")));
    }
    if (this.numVal("sensor_carbon_filter_saturation") >= 100) {
      alerts.push(this._alert("warning", "mdi:air-filter", this._t("hood.change_carbon_filter")));
    }
    return alerts.join("");
  }

  _badges() {
    return [
      ["sensor_grease_filter_saturation", "hood.grease_filter"],
      ["sensor_carbon_filter_saturation", "hood.carbon_filter"],
    ].map(([key, label]) => {
      const value = this.numVal(key);
      if (value == null) return "";
      const color = value >= 100 ? "var(--error-color, #db4437)" : value >= 80 ? "var(--warning-color, #ffa600)" : undefined;
      return this._badge("mdi:air-filter", `${this._num(value, 0)} %`, { key, label: this._t(label), color });
    });
  }

  _onAction(action, el) {
    const fan = this._fan();
    if (action === "fan-speed" && fan) {
      const speed = Number(el.dataset.speed);
      const pct = speed === 0 ? 0 : Math.round((speed * 100) / fan.count);
      this._fanPending = { pct, time: Date.now() };
      this._render();
      if (speed === 0) this._call("fan", "turn_off", { entity_id: fan.id });
      else this._call("fan", "set_percentage", { entity_id: fan.id, percentage: pct });
    } else if (action === "fan-boost" && fan) {
      const preset = fan.boost ? "None" : "Boost";
      this._pending[`${fan.id}#preset`] = { value: preset, time: Date.now() };
      this._render();
      this._call("fan", "set_preset_mode", { entity_id: fan.id, preset_mode: preset });
    } else if (action === "hood-program") {
      // Picking a program starts it: the hood has no Start button. Picking the running one stops the fan.
      const option = el.dataset.option;
      if (this._timedProgram(this._d)?.key === option && fan) {
        this._fanPending = { pct: 0, time: Date.now() };
        this._render();
        this._call("fan", "turn_off", { entity_id: fan.id });
      } else {
        this._select("select_program", option);
      }
    } else if (action === "brightness") {
      this._stepBrightness(el.dataset.key, Number(el.dataset.delta));
    }
  }

}

// ---------------------------------------------------------------------------
// Coffee machine
// ---------------------------------------------------------------------------

const COFFEE_SIZES = { small: "S", medium: "M", large: "L", verylarge: "XL" };

class CoffeeCard extends HomeConnectCard {
  static kind = "coffee";

  getCardSize() {
    return 6;
  }

  // A value of a coffee setting in the card's words, else as the integration names it
  _coffeeValue(group, value, key) {
    const path = `coffee.${group}.${String(value).toLowerCase()}`;
    const text = this._t(path);
    if (text !== path) return text;
    const stateObj = this.st(key);
    return stateObj ? this._fmtState(stateObj, value) : String(value);
  }

  _percent(option) {
    const n = String(option).match(/^(\d+)/)?.[1];
    return n ? `${n} %` : String(option);
  }

  _programTitle() {
    return this._t("coffee.beverage");
  }

  // While a beverage is made: what the machine is doing, with the progress when it reports it
  _brewing(d) {
    if (!d.running) return "";
    const name = d.program ? this._programLabel(d.program) : "";
    // A care program and its phase can have the same name, such as Cleaning
    const phase = this._phase();
    const text = phase && phase !== name ? phase : this._t(`op.${d.op}`);
    const progress = this.numVal("sensor_program_progress");
    const bar = progress > 0 ? `<div class="bar"><div style="width:${clamp(progress, 0, 100)}%"></div></div>` : "";
    return `
      <div class="compact">
        <div class="compact-line"><span class="strong">${esc(text)}</span><span class="muted">${progress > 0 ? `${this._num(progress, 0)} %` : ""}</span></div>
        ${bar}
      </div>`;
  }

  _waterTemperature(option) {
    const n = String(option).match(/^(\d+)/)?.[1];
    return n ? `${n} °C` : String(option);
  }

  // What the machine is doing: grinding, brewing, frothing the milk
  _phase() {
    const value = this.val("sensor_coffeemaker_process_phase");
    if (!value || UNAVAILABLE.has(value) || value.toLowerCase() === "none") return "";
    return this._coffeeValue("phases", value, "sensor_coffeemaker_process_phase");
  }

  _controls(d) {
    const parts = [this._brewing(d), this._programSelect(d)];
    if (!d.running) {
      const quantity = this.st("number_fill_quantity");
      parts.push(
        this._optionStepper("select_bean_amount", {
          label: this._t("coffee.strength"),
          icon: "mdi:seed-outline",
          format: (option) => this._coffeeValue("bean_amount_values", option, "select_bean_amount"),
        }),
        this._stepper("number_fill_quantity", {
          label: this._t("coffee.quantity"),
          icon: "mdi:cup-water",
          step: Number(quantity?.attributes.step) || 10,
          format: (value) => `${this._num(value, 0)} ${quantity?.attributes.unit_of_measurement || "ml"}`,
        }),
        this._optionStepper("select_coffee_milk_ratio", {
          label: this._t("coffee.milk_ratio"),
          icon: "mdi:beaker-outline",
          format: (option) => this._percent(option),
        }),
        this._segmented("select_aroma_select", {
          label: this._t("coffee.aroma"),
          icon: "mdi:scent",
          format: (option) => this._coffeeValue("aroma_values", option, "select_aroma_select"),
        }),
        this._segmented("select_beverage_size", {
          label: this._t("coffee.size"),
          icon: "mdi:cup-outline",
          format: (option) => COFFEE_SIZES[String(option).toLowerCase()] ?? option,
        }),
        this._segmented("select_hot_water_temperature", {
          label: this._t("coffee.water_temperature"),
          icon: "mdi:thermometer-water",
          // Short, so the four temperatures fit next to the label
          format: (option) => this._waterTemperature(option).replace(" °C", "°"),
        }),
        this._options(d, ["switch_multiple_beverages"]),
      );
    }
    parts.push(this._hints(d), this._actions(d));
    return parts.join("");
  }

  // A beverage can't be paused: while it's made there's only Stop
  _actions(d) {
    if (!d.running) return super._actions(d);
    if (!this.eid("button_abort_program")) return "";
    const disabled = !this.ok("button_abort_program") && this.val("button_abort_program") !== "unknown";
    return `
      <div class="actions">
        <button class="ctrl ${this._stopArmed ? "confirm" : ""}" data-action="press" data-key="button_abort_program" ${disabled ? "disabled" : ""}>
          <ha-icon icon="mdi:stop"></ha-icon><span>${esc(this._t(this._stopArmed ? "stop_confirm" : "stop"))}</span>
        </button>
      </div>`;
  }

  _alerts(d) {
    const alerts = [];
    const add = (show, type, icon, path) => {
      if (show) alerts.push(this._alert(type, icon, this._t(path)));
    };
    // The step of a care program, such as inserting the cleaning tablet, comes first
    const step = this.val("sensor_coffee_care_program_step");
    if (step && !UNAVAILABLE.has(step) && step !== "none") {
      alerts.push(this._alert("info", "mdi:hand-back-right-outline", this._coffeeValue("care_steps", step, "sensor_coffee_care_program_step")));
    }
    const water = this.val("sensor_water_tank");
    const tray = this.val("sensor_drip_tray");
    const descaling = this.val("sensor_coffee_descaling");
    add(this.on("binary_sensor_bean_container_empty"), "warning", "mdi:seed-outline", "coffee.alert.beans");
    add(water === "empty", "warning", "mdi:water-outline", "coffee.alert.water_empty");
    add(water === "not_inserted", "warning", "mdi:water-off-outline", "coffee.alert.water_missing");
    add(tray === "full", "warning", "mdi:tray-full", "coffee.alert.tray_full");
    add(tray === "not_inserted", "warning", "mdi:tray-alert", "coffee.alert.tray_missing");
    add(this.on("binary_sensor_coffee_brewing_unit_missing"), "error", "mdi:alert-circle-outline", "coffee.alert.brewing_unit_missing");
    add(this.on("binary_sensor_coffee_outlet_missing"), "error", "mdi:alert-circle-outline", "coffee.alert.outlet_missing");
    add(this.on("binary_sensor_coffee_close_door"), "info", "mdi:door-closed", "alert.close_door");
    add(descaling === "blocked", "error", "mdi:water-alert-outline", "coffee.alert.descale_blocked");
    add(descaling === "overdue", "warning", "mdi:water-alert-outline", "coffee.alert.descale_overdue");
    add(descaling === "due", "info", "mdi:water-sync", "coffee.alert.descale_due");
    add(this.on("binary_sensor_coffee_calc_n_clean_due"), "info", "mdi:spray-bottle", "coffee.alert.calc_n_clean");
    add(this.on("binary_sensor_coffee_cleaning_due"), "info", "mdi:spray-bottle", "coffee.alert.cleaning");
    add(this.on("binary_sensor_coffee_clean_brewing_unit"), "info", "mdi:spray-bottle", "coffee.alert.clean_brewing_unit");
    add(this.on("binary_sensor_coffee_water_filter_change"), "info", "mdi:filter-outline", "coffee.alert.water_filter");
    if (d.op === "Error") alerts.push(this._alert("error", "mdi:alert-circle-outline", this._t("alert.error")));
    return alerts.join("");
  }

  // The water tank and the drip tray stay in sight, like the salt and the rinse aid of the dishwasher
  _badges() {
    const ok = "var(--success-color, #43a047)";
    const low = "var(--warning-color, #ffa600)";
    const bad = "var(--error-color, #db4437)";
    const supply = (key, icon, label, values, colors) => {
      if (!this.ok(key)) return "";
      const value = String(this.val(key)).toLowerCase();
      return this._badge(icon, this._coffeeValue(values, value, key), { key, label: this._t(label), color: colors[value] });
    };
    return [
      supply("sensor_water_tank", "mdi:water-outline", "coffee.water", "water_values", { full: ok, nearly_empty: low, empty: bad, not_inserted: bad }),
      supply("sensor_drip_tray", "mdi:tray", "coffee.tray", "tray_values", { ok, full: bad, not_inserted: bad }),
    ];
  }
}

// ---------------------------------------------------------------------------
// Fridge and freezer
// ---------------------------------------------------------------------------

// The compartments with their temperature, and for the chillers their mode and humidity
const COMPARTMENTS = [
  { id: "fridge", icon: "mdi:fridge-top", setpoint: "number_setpoint_refrigerator" },
  { id: "freezer", icon: "mdi:snowflake", setpoint: "number_setpoint_freezer" },
  { id: "chiller", icon: "mdi:food-apple-outline", setpoint: "number_setpoint_chiller_common", preset: "select_chiller_common_preset" },
  { id: "chiller_left", icon: "mdi:food-apple-outline", setpoint: "number_setpoint_chiller_left", preset: "select_chiller_left_preset", humidity: "select_chiller_left_humidity" },
  { id: "chiller_right", icon: "mdi:food-apple-outline", setpoint: "number_setpoint_chiller_right", preset: "select_chiller_right_preset", humidity: "select_chiller_right_humidity" },
];

const COMPARTMENT_DOORS = {
  fridge: "binary_sensor_fridge_door_state",
  freezer: "binary_sensor_freezer_door_state",
  chiller: "binary_sensor_chiller_common_door_state",
};

class FridgeCard extends HomeConnectCard {
  static kind = "fridge";

  getCardSize() {
    return 5;
  }

  _zoneName(id) {
    return this._t(`fridge.${id}`);
  }

  _doorOpen() {
    return super._doorOpen() || Object.values(COMPARTMENT_DOORS).some((key) => this.val(key) === "on");
  }

  // No program to show: the modes that are on, else an open door
  _statusText(d) {
    if (d.offline || d.off) return super._statusText(d);
    const modes = this._optionKeys()
      .filter((key) => this.val(key) === "on" && key !== "switch_refrigerator_dispenser_enabled")
      .map((key) => OPTION_META[key]?.[this._lang])
      .filter(Boolean);
    if (modes.length) return modes.join(" · ");
    return this._t(this._doorOpen() ? "door.open" : "door.closed");
  }

  // No dial: the temperatures are rows
  _body(d) {
    const rows = COMPARTMENTS.map((zone) => {
      const name = this._zoneName(zone.id);
      const stateObj = this.st(zone.setpoint);
      const unit = stateObj?.attributes.unit_of_measurement || "°C";
      return [
        this._stepper(zone.setpoint, { label: name, icon: zone.icon, step: 1, format: (v) => `${this._num(v, 0)} ${unit}` }),
        zone.preset ? this._optionStepper(zone.preset, { label: `${name} · ${this._t("fridge.mode")}`, icon: "mdi:tune-variant" }) : "",
        zone.humidity ? this._optionStepper(zone.humidity, { label: `${name} · ${this._t("fridge.humidity")}`, icon: "mdi:water-percent" }) : "",
      ].join("");
    });
    const parts = [
      ...rows,
      this._segmented("select_refrigerator_dispenser_function", { label: this._t("fridge.dispenser"), icon: "mdi:cup-water" }),
      this._lightRows(["light_internal"]),
      this._options(d),
      this._hints(d, { start: false }),
      d.off ? this._powerOn() : "",
    ];
    return `<div class="controls">${parts.join("")}</div>`;
  }

  _alerts() {
    const alerts = [];
    const add = (on, type, icon, path, zone) => {
      if (on) alerts.push(this._alert(type, icon, this._t(path, zone ? { zone: this._zoneName(zone) } : undefined)));
    };
    const doors = { fridge: "fridge", freezer: "freezer", chiller: "chiller_common" };
    for (const [zone, key] of Object.entries(doors)) {
      add(this.on(`binary_sensor_door_alarm_${key}`), "warning", "mdi:door-open", "fridge.door_alarm", zone);
    }
    const temperatures = { freezer: "freezer", chiller: "chiller_common", chiller_left: "chiller_left", chiller_right: "chiller_right" };
    for (const [zone, key] of Object.entries(temperatures)) {
      add(this.on(`binary_sensor_temperature_alarm_${key}`), "error", "mdi:thermometer-alert", "fridge.temp_alarm", zone);
    }
    add(this.on("binary_sensor_freezer_appliance_error"), "error", "mdi:alert-circle-outline", "alert.error");
    add(this.on("binary_sensor_freezer_low_voltage"), "warning", "mdi:flash-alert-outline", "alert.low_voltage");
    if (this.on("binary_sensor_water_filter_full")) add(true, "warning", "mdi:water-alert-outline", "fridge.filter_full");
    else add(this.on("binary_sensor_water_filter_almost_full"), "info", "mdi:water-alert-outline", "fridge.filter_soon");
    add(this.on("binary_sensor_water_expired"), "info", "mdi:water-sync", "fridge.water_expired");
    add(this.on("binary_sensor_ice_expired"), "info", "mdi:cube-outline", "fridge.ice_expired");
    add(this.on("binary_sensor_party_mode_empty_ice_hopper"), "info", "mdi:cube-off-outline", "fridge.ice_empty");
    return alerts.join("");
  }

  _badges() {
    const doors = Object.entries(COMPARTMENT_DOORS)
      .filter(([, key]) => this.ok(key))
      .map(([zone, key]) => {
        const open = this.on(key);
        return this._badge(open ? "mdi:door-open" : "mdi:door-closed", this._t(open ? "door.open" : "door.closed"), {
          key,
          label: this._zoneName(zone),
          color: open ? "var(--accent)" : undefined,
        });
      });
    // Appliances with a single door report only the door of the appliance
    const badges = doors.length ? doors : [this._doorBadge()];
    const saturation = this.numVal("sensor_water_filter_saturation");
    if (saturation != null) {
      badges.push(this._badge("mdi:water-check-outline", `${this._num(saturation, 0)} %`, { key: "sensor_water_filter_saturation", label: this._t("fridge.water_filter") }));
    }
    if (this.on("binary_sensor_refrigerator_defrost")) {
      badges.push(this._badge("mdi:snowflake-melt", this._t("fridge.defrost"), { key: "binary_sensor_refrigerator_defrost" }));
    }
    if (this.on("switch_refrigerator_sabbath_mode")) {
      badges.push(this._badge("mdi:candelabra", this._t("fridge.sabbath"), { key: "switch_refrigerator_sabbath_mode" }));
    }
    return badges;
  }

  _onAction(action, el) {
    if (action === "brightness") this._stepBrightness(el.dataset.key, Number(el.dataset.delta));
  }
}

// ---------------------------------------------------------------------------
// Visual editor
// ---------------------------------------------------------------------------

class HomeConnectCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _render() {
    if (!this._hass || !this._config) return;
    const kind = KINDS[this.kind] ? this.kind : "washer";
    const lang = cardLang(this._hass.locale?.language || this._hass.language);
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        const config = { ...ev.detail.value };
        for (const key of Object.keys(config)) {
          if (config[key] === "" || config[key] === undefined) delete config[key];
        }
        this._config = config;
        fire(this, "config-changed", { config });
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.data = this._config;
    this._form.schema = [
      {
        name: "device_id",
        required: true,
        selector: { device: { filter: KINDS[kind].models.map((model) => ({ integration: DOMAIN, model })) } },
      },
      { name: "name", selector: { text: {} } },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "color", selector: { ui_color: { default_color: KINDS[kind].color } } },
          ...(["hob", "hood", "coffee", "fridge"].includes(kind) ? [] : [{ name: "hide_hero", selector: { boolean: {} } }]),
        ],
      },
      { name: "hide_settings", selector: { boolean: {} } },
      ...(kind === "washer" ? [{ name: "show_temperature", selector: { boolean: {} } }] : []),
      ...(["washer", "dryer", "dishwasher"].includes(kind) ? [{ name: "show_forecast", selector: { boolean: {} } }] : []),
      ...(["washer", "dryer", "dishwasher"].includes(kind) ? [{ name: "show_today", selector: { boolean: {} } }] : []),
      ...(["washer", "dryer", "dishwasher"].includes(kind) ? [{ name: "show_done_alert", selector: { boolean: {} } }] : []),
      ...(["hob", "hood", "fridge"].includes(kind) ? [] : [{ name: "confirm_stop", selector: { boolean: {} } }]),
      // The hood keeps its controls anyway
      ...(kind === "hood" ? [] : [{ name: "show_when_off", selector: { boolean: {} } }]),
    ];
    this._form.computeLabel = (schema) => STRINGS[lang].editor[schema.name] ?? schema.name;
  }
}

// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------

const CARD_CLASSES = { washer: WasherCard, dryer: DryerCard, dishwasher: DishwasherCard, oven: OvenCard, hob: HobCard, hood: HoodCard, coffee: CoffeeCard, fridge: FridgeCard };

if (!customElements.get("homeconnect-card-editor")) {
  customElements.define("homeconnect-card-editor", HomeConnectCardEditor);
}

const pageLang = cardLang(document.querySelector("home-assistant")?.hass?.language || navigator.language);

window.customCards = window.customCards || [];
for (const [kind, cardClass] of Object.entries(CARD_CLASSES)) {
  const { tag } = KINDS[kind];
  if (customElements.get(tag)) continue;
  customElements.define(tag, cardClass);
  window.customCards.push({
    type: tag,
    name: `Home Connect ${STRINGS[pageLang].card[kind]}`,
    description: STRINGS[pageLang].card.description,
    preview: true,
  });
}

console.info(
  `%c BOSCH HOME CONNECT CARDS %c ${VERSION} `,
  "color: white; background: #009ac7; font-weight: 700;",
  "color: #009ac7; background: white; font-weight: 700;",
);
