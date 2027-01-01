import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { products } from "~/data";
import { categories } from "~/data/categories";
import { CloseIcon, DownIcon } from "./icons";
import { imageInfo, Picture } from "./ProductImage";

const NONE = "Not sure yet";
const groups = categories.map((c) => ({ ...c, items: products.filter((p) => p.category === c.id) }));

/** Choose one of the products: type to narrow the list, or scroll it. Empty means "not sure yet". */
export function ProductPicker({ id, value, onChange }: { id: string; value: string; onChange: (name: string) => void }) {
  const list = useId();
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [typed, setTyped] = useState<string | null>(null); // null until something is typed
  const [at, setAt] = useState(0);
  const box = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);

  const words = (typed ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const key = words.join(" ");
  const shown = useMemo(() => {
    const has = (text: string) => key.split(" ").every((w) => text.toLowerCase().includes(w));
    return groups.map((g) => ({ ...g, items: g.items.filter((p) => has(`${p.name} ${p.model ?? ""} ${g.name}`)) })).filter((g) => g.items.length);
  }, [key]);
  const names = useMemo(() => [...(key ? [] : [""]), ...shown.flatMap((g) => g.items.map((p) => p.name))], [shown, key]);
  const chosen = products.find((p) => p.name === value);

  const show = () => {
    if (open) return;
    const r = input.current!.getBoundingClientRect(), below = innerHeight - r.bottom;
    setUp(below < 300 && r.top - 90 > below);
    setAt(Math.max(0, names.indexOf(value)));
    setOpen(true);
  };
  const hide = () => { setOpen(false); setTyped(null); };
  const take = (name: string) => { onChange(name); hide(); };

  // Keep the marked line in view, inside the list only: the page itself stays put.
  useEffect(() => {
    if (!open) return;
    const el = document.getElementById(`${list}-${at}`), l = el?.closest<HTMLElement>(".pick-list");
    if (!el || !l) return;
    const a = el.getBoundingClientRect(), b = l.getBoundingClientRect();
    if (a.top < b.top + 44) l.scrollTop -= b.top + 44 - a.top;
    else if (a.bottom > b.bottom - 8) l.scrollTop += a.bottom - b.bottom + 8;
  }, [open, at, list]);

  const onKeyDown = (e: KeyboardEvent) => {
    const go = (i: number) => { e.preventDefault(); if (open) setAt(Math.max(0, Math.min(names.length - 1, i))); else show(); };
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at - 1);
    else if (e.key === "PageDown" && open) go(at + 6);
    else if (e.key === "PageUp" && open) go(at - 6);
    else if (e.key === "Enter" && open) { e.preventDefault(); if (names[at] !== undefined) take(names[at]); }
    else if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); hide(); }
  };

  let n = key ? -1 : 0;
  const line = (i: number, name: string) => ({
    id: `${list}-${i}`, role: "option", "aria-selected": name === value, "data-at": i === at || undefined,
    onPointerMove: () => { if (i !== at) setAt(i); }, onClick: () => take(name), className: "pick-item",
  }) as const;

  return (
    <div ref={box} className="pick" onBlur={(e) => { if (!box.current!.contains(e.relatedTarget)) hide(); }}>
      {chosen && !open && imageInfo(chosen.image) && <span className="pick-thumb pick-now"><Picture name={chosen.image!} alt="" sizes="3rem" className={imageInfo(chosen.image)!.scene ? "object-cover" : "object-contain"} /></span>}
      <input
        ref={input} id={id} name="product" type="text" role="combobox" autoComplete="off" spellCheck={false}
        aria-expanded={open} aria-controls={list} aria-autocomplete="list" aria-activedescendant={open && names.length ? `${list}-${at}` : undefined}
        className={`field ${chosen && !open ? "pick-has" : ""}`} value={open ? typed ?? "" : value} placeholder={open ? "Type a name or model, or scroll" : NONE}
        onClick={show} onKeyDown={onKeyDown}
        onChange={(e) => { const t = e.target.value; if (!open) show(); setTyped(t); setAt(0); }}
      />
      {value && !open
        ? <button type="button" className="pick-end" aria-label="Clear the product" onClick={() => { onChange(""); input.current!.focus(); }}><CloseIcon width={18} height={18} /></button>
        : <span className="pick-end pointer-events-none" aria-hidden="true"><DownIcon width={20} height={20} className={open ? "rotate-180" : ""} /></span>}
      <div className={`pick-panel ${up ? "is-up" : ""}`} hidden={!open} onPointerDown={(e) => { if (e.pointerType === "mouse") e.preventDefault(); }}>
        <div id={list} role="listbox" aria-label="Products" tabIndex={-1} className="pick-list">
          {open && !key && <div {...line(0, "")}><span className="pick-thumb" aria-hidden="true">?</span><span>{NONE}</span></div>}
          {open && shown.map((g) => (
            <div key={g.id} role="group" aria-labelledby={`${list}-${g.id}`}>
              <div id={`${list}-${g.id}`} role="presentation" className="pick-group">{g.name}</div>
              {g.items.map((p) => {
                const pic = imageInfo(p.image);
                return (
                  <div key={p.slug} {...line(++n, p.name)}>
                    <span className="pick-thumb" aria-hidden="true">{pic ? <Picture name={p.image!} alt="" sizes="3rem" className={pic.scene ? "object-cover" : "object-contain"} /> : p.name[0]}</span>
                    <span>{p.name}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {open && !names.length && <p className="p-5">No product by that name. Leave it empty and describe it below.</p>}
      </div>
      <span role="status" className="sr-only">{open && key ? `${names.length} found` : ""}</span>
    </div>
  );
}
