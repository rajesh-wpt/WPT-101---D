// Tells the notes list to reload after this device saves, adds or deletes something.
// (Live updates cover changes from other devices; this covers our own, even if live updates are blocked.)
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