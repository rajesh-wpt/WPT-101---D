type Listener = () => void;
const listeners = new Set<Listener>();

export function onNotesChanged(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyNotesChanged(): void {
  listeners.forEach((listener) => listener());
}
