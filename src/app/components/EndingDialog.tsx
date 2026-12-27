"use client";

import { section, useGame } from "../useGame";
import { Modal } from "./Modal";

export function EndingDialog() {
  const settled = useGame((state) => state.settled);
  const close = useGame((state) => state.closeEnding);
  const silent = section.scenes.length - settled.length;

  return (
    <Modal title="The first length is understood" onClose={close}>
      <div className="flex flex-col gap-5 text-xl leading-relaxed">
        <p>{section.closing}</p>
        <p>
          You take the lamp away, and the dyke does not go back to being stone. Then you look along the silk once more,
          toward the western edge. Something has been added to the painting since you untied it.
        </p>
        {silent > 0 ? <p>Not everyone here has been answered. Some of them are still at their festival.</p> : null}
        <p className="border-t border-ink/25 pt-4 text-lg text-faded">
          This is the end of the demo. The second length is still tied. You can stay with this one as long as you like.
        </p>
        <button type="button" onClick={close} className="self-start bg-ink px-6 py-2.5 text-paper hover:bg-cinnabar">
          Go back to the scroll
        </button>
      </div>
    </Modal>
  );
}
