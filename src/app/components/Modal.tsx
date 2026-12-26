"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A sheet of paper over the scroll. The browser's own dialog handles focus and Escape. */
export function Modal({ title, onClose, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="sheet m-auto flex max-h-[88dvh] w-[min(56rem,94vw)] flex-col p-0 text-ink backdrop:bg-lacquer/70"
    >
      <header className="flex items-center justify-between gap-4 border-b border-ink/25 px-6 py-4">
        <h2 className="text-2xl font-bold">{title}</h2>
        <button type="button" onClick={onClose} className="border border-ink/40 px-4 py-1.5 hover:bg-silk">
          Close
        </button>
      </header>
      {/* Focusable so that it can be scrolled with the keyboard. */}
      <div role="region" aria-label={`${title}, contents`} tabIndex={0} className="overflow-y-auto px-6 py-5">
        {children}
      </div>
    </dialog>
  );
}
