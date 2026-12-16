// Workshop J3 — Programme principal : node src/main.ts
import { Caisse, CarteBancaire, Virement, PaiementMobile, PaiementBase, type Recu } from "./paiement.ts";

// Un nouveau moyen de paiement, ajouté sans modifier paiement.ts (principe ouvert/fermé)
class PaiementALaLivraison extends PaiementBase {
  readonly nom = "paiement à la livraison";
  protected frais(): number {
    return 5;
  }
}

const caisse = new Caisse();
for (const moyen of [new CarteBancaire(), new Virement(), new PaiementMobile(), new PaiementALaLivraison()]) {
  caisse.enregistrer(moyen);
}
console.log("Moyens acceptés :", caisse.moyensDisponibles.join(", "));

const afficher = (r: Recu): void => console.log(`${r.moyen} : ${r.montant} TND + ${r.frais} TND de frais = ${r.total} TND`);
afficher(caisse.encaisser("carte bancaire", 200));
afficher(caisse.encaisser("virement", 1200));
afficher(caisse.encaisser("paiement à la livraison", 80));
try {
  caisse.encaisser("paiement mobile", 900);
} catch (e) {
  console.log("Refusé :", (e as Error).message);
}
console.log("Total encaissé :", caisse.totalEncaisse(), "TND");
