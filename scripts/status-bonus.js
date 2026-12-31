/**
 * Opcjonalny bonus ze statusu przy KAŻDYM rzucie poza walką (ustawienie `statusBonusOutOfCombat`).
 *
 * Warunek „poza walką" jest taki sam jak w systemie przy domyślnej trudności +20/+0
 * (RollDialog._defaultDifficulty: game.combat.started). Bonus dodajemy w computeInitialFields:
 * po wyzerowaniu pól, a przed wpisami gracza, więc nie kumuluje się przy przeliczeniach okna,
 * a wartość wpisana ręcznie go zastępuje. Rzuty bez okna (skipDialog) idą tą samą drogą.
 *
 * Rzuty z osi czasu mają bonus w `fields.modifier` i znacznik `wdtStatusMod` — tu je pomijamy.
 */

import { MODULE_ID, t } from "./const.js";
import { statusRollModifier } from "./templates.js";

const ACTOR_TYPES = ["character", "npc"];

/** Bonus należny temu oknu testu (0 = brak). */
function bonusFor(dialog) {
  if (!game.settings.get(MODULE_ID, "statusBonusOutOfCombat")) return 0;
  if (game.combat?.started) return 0;
  if (dialog.context?.wdtStatusMod) return 0;
  if (!ACTOR_TYPES.includes(dialog.actor?.type)) return 0;
  return statusRollModifier(dialog.actor);
}

// Hooks.call: zwrócenie false przerwałoby inne moduły — handler niczego nie zwraca.
Hooks.on("wfrp4e:createRollDialog", (dialog) => {
  if (typeof dialog?.computeInitialFields !== "function") return;
  const base = dialog.computeInitialFields.bind(dialog);
  dialog.computeInitialFields = async function () {
    await base();
    try {
      const bonus = bonusFor(dialog);
      if (!bonus) return;
      dialog.fields.modifier = (Number(dialog.fields.modifier) || 0) + bonus;
      dialog.tooltips?.add("modifier", bonus, t("WDT.StatusBonus"));
    } catch (e) {
      console.error("WDT | bonus ze statusu pominięty", e);
    }
  };
});
