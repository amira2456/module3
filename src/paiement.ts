// Workshop J3 — Paiements SoukLina : carte bancaire, virement, paiement mobile (montants en TND)

export type Recu = { moyen: string; montant: number; frais: number; total: number };

export interface MoyenPaiement {
  readonly nom: string;
  payer(montant: number): Recu;
}

const arrondir = (montant: number): number => Math.round(montant * 1000) / 1000;

export abstract class PaiementBase implements MoyenPaiement {
  abstract readonly nom: string;
  protected abstract frais(montant: number): number;

  payer(montant: number): Recu {
    if (montant <= 0) throw new Error("montant invalide");
    const frais = arrondir(this.frais(montant));
    return { moyen: this.nom, montant, frais, total: arrondir(montant + frais) };
  }
}

export class CarteBancaire extends PaiementBase {
  readonly nom = "carte bancaire";

  protected frais(montant: number): number {
    return montant * 0.015;
  }
}

export class Virement extends PaiementBase {
  readonly nom = "virement";

  protected frais(): number {
    return 2;
  }
}

export class PaiementMobile extends PaiementBase {
  static readonly PLAFOND = 500;
  readonly nom = "paiement mobile";

  protected frais(montant: number): number {
    return montant * 0.01;
  }
  override payer(montant: number): Recu {
    if (montant > PaiementMobile.PLAFOND) throw new Error("plafond du paiement mobile dépassé");
    return super.payer(montant);
  }
}

export class Caisse {
   #moyens = new Map<string, MoyenPaiement>();
  #recus: Recu[] = [];

  enregistrer(moyen: MoyenPaiement): void {
    this.#moyens.set(moyen.nom, moyen);
  }

  get moyensDisponibles(): string[] {
    return [...this.#moyens.keys()];
  }

  encaisser(nomDuMoyen: string, montant: number): Recu {
    const moyen = this.#moyens.get(nomDuMoyen);
    if (moyen === undefined) throw new Error(`moyen de paiement inconnu : ${nomDuMoyen}`);
    const recu = moyen.payer(montant);
    this.#recus.push(recu);
    return recu;
  }

  get recus(): Recu[] {
    return this.#recus.map((r) => ({ ...r }));
  }

  totalEncaisse(): number {
    return arrondir(this.#recus.reduce((somme, r) => somme + r.total, 0));
  }
}
