"use client";
import React, { createContext, useCallback, useContext, useState } from "react";
import Overlay from "./Overlay";

interface Ask {
  title: string;
  text?: string;
  confirm?: string;
  danger?: boolean;
  // when given, the dialog asks for a line of text
  input?: { label: string; placeholder?: string };
}

type Answer = string | null;
const DialogContext = createContext<(ask: Ask) => Promise<Answer>>(async () => null);

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState<{ ask: Ask; done: (answer: Answer) => void } | null>(null);
  const [value, setValue] = useState("");

  const show = useCallback(
    (ask: Ask) =>
      new Promise<Answer>((done) => {
        setValue("");
        setOpen({ ask, done });
      }),
    []
  );

  const finish = (answer: Answer) => {
    open?.done(answer);
    setOpen(null);
  };

  return (
    <DialogContext.Provider value={show}>
      {children}
      {open && (
        <Overlay label={open.ask.title} onClose={() => finish(null)}>
          <form
            className="flex flex-col gap-4 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              finish(value.trim() || "yes");
            }}
          >
            <div>
              <h2 className="text-base font-semibold">{open.ask.title}</h2>
              {open.ask.text && <p className="mt-1 break-words text-sm text-slate-500">{open.ask.text}</p>}
            </div>
            {open.ask.input && (
              <label className="label">
                {open.ask.input.label}
                <input className="input" data-autofocus required placeholder={open.ask.input.placeholder} value={value} onChange={(e) => setValue(e.target.value)} />
              </label>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => finish(null)}>
                Cancel
              </button>
              <button type="submit" data-autofocus={open.ask.input ? undefined : true} className={open.ask.danger ? "btn-danger" : "btn-primary"}>
                {open.ask.confirm ?? "Confirm"}
              </button>
            </div>
          </form>
        </Overlay>
      )}
    </DialogContext.Provider>
  );
}

// resolves to null when cancelled
export const useDialog = () => useContext(DialogContext);
