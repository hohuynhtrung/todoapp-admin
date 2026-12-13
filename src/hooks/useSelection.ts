import { useState } from "react";

export function useSelection<T extends { id: string }>() {
  const [items, setItems] = useState<Map<string, T>>(() => new Map());

  const toggle = (item: T) =>
    setItems((prev) => {
      const next = new Map(prev);
      if (next.has(item.id)) next.delete(item.id);
      else next.set(item.id, item);
      return next;
    });

  const setMany = (list: T[], on: boolean) =>
    setItems((prev) => {
      const next = new Map(prev);
      for (const item of list) {
        if (on) next.set(item.id, item);
        else next.delete(item.id);
      }
      return next;
    });

  const deselect = (ids: string[]) =>
    setItems((prev) => {
      const next = new Map(prev);
      for (const id of ids) next.delete(id);
      return next;
    });

  const clear = () => setItems(new Map());

  return {
    ids: new Set(items.keys()),
    items: [...items.values()],
    size: items.size,
    toggle,
    setMany,
    deselect,
    clear,
  };
}
