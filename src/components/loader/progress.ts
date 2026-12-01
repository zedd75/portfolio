/**
 * Avancement réel du chargement, partagé entre la scène (qui annonce ses étapes) et l'écran
 * de chargement (qui l'affiche). Rien d'inventé : chaque palier correspond à une étape franchie.
 * Étapes de l'accueil : polices, choix du mode, scène 3D créée, test de fluidité (ou image fixe chargée).
 */
type Listener = () => void;

let target = 0;
let done = false;
let sceneExpected = false;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((listener) => listener());
}

export const loading = {
  /** Appelé par la scène 3D : la page a une scène, le chargement attend son verdict. */
  expectScene() {
    sceneExpected = true;
  },
  get sceneExpected() {
    return sceneExpected;
  },
  /** Palier franchi (0 à 100). L'avancement ne recule jamais. */
  report(value: number) {
    if (done || value <= target) return;
    target = Math.min(value, 99);
    emit();
  },
  /** Tout est prêt : le site peut apparaître. */
  finish() {
    if (done) return;
    target = 100;
    done = true;
    emit();
  },
  get target() {
    return target;
  },
  get done() {
    return done;
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
