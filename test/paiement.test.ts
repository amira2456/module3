import { test } from "node:test";
import assert from "node:assert/strict";
import * as src from "../src/paiement.ts"; // espace de noms : les tests se chargent même si une fonction manque encore
const { Caisse, CarteBancaire, Virement, PaiementMobile } = src;

test("carte bancaire : frais de 1,5 %", () => {
  assert.deepEqual(new CarteBancaire().payer(200), { moyen: "carte bancaire", montant: 200, frais: 3, total: 203 });
  assert.throws(() => new CarteBancaire().payer(0), /montant invalide/);
});
test("virement : frais fixes de 2 TND", () => assert.equal(new Virement().payer(1200).total, 1202));
test("paiement mobile : frais de 1 % et plafond", () => {
  assert.equal(new PaiementMobile().payer(100).frais, 1);
  assert.throws(() => new PaiementMobile().payer(900), /plafond/);
});
test("caisse : enregistrer et encaisser", () => {
  const caisse = new Caisse();
  caisse.enregistrer(new CarteBancaire());
  caisse.enregistrer(new Virement());
  assert.deepEqual(caisse.moyensDisponibles, ["carte bancaire", "virement"]);
  assert.equal(caisse.encaisser("carte bancaire", 200).total, 203);
  assert.throws(() => caisse.encaisser("chèque", 10), /inconnu/);
});
test("caisse : reçus en copie et total encaissé", () => {
  const caisse = new Caisse();
  caisse.enregistrer(new CarteBancaire());
  caisse.enregistrer(new Virement());
  caisse.encaisser("carte bancaire", 200);
  caisse.encaisser("virement", 1200);
  assert.equal(caisse.recus.length, 2);
  const premier = caisse.recus[0];
  if (premier) premier.total = 0;
  assert.equal(caisse.totalEncaisse(), 1405);
});
