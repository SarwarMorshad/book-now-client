import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { errorText } from "../services/api";
import { focusMain, isFocusLost } from "../utils/focus";
import Button from "./Button";

/**
 * A button that changes something on the server, then reloads the lists named in `refresh`.
 * `done` is the message, or makes it from the reply. With `confirm` ({ title, body, yes }) it asks first; `body` is a sentence or its own layout. `after` runs once it worked.
 */
const ActionButton = ({ run, done, refresh = [], confirm, after, children, ...props }) => {
  const button = useRef(null);
  const dialog = useRef(null);
  const queryClient = useQueryClient();
  const reload = () => Promise.all(refresh.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
  const action = useMutation({
    mutationFn: run,
    onSuccess: async (reply) => {
      dialog.current?.close();
      if (done) toast.success(typeof done === "function" ? done(reply) : done);
      await reload();
      after?.();
      keepPlace();
    },
    onError: async (error) => {
      dialog.current?.close();
      toast.error(errorText(error));
      // It often fails because something changed meanwhile, so show how things are now.
      await reload();
      keepPlace();
    },
  });
  const start = () => action.mutate();
  // The button is off while it works, and may be gone afterwards. Either way the keyboard would lose its place.
  const keepPlace = () =>
    setTimeout(() => {
      if (!isFocusLost()) return;
      if (button.current) button.current.focus();
      else focusMain();
    }, 50);

  return (
    <>
      <Button
        ref={button}
        disabled={action.isPending}
        onClick={confirm ? () => dialog.current.showModal() : start}
        {...props}
      >
        {children}
      </Button>
      {confirm && (
        <dialog ref={dialog} className="dialog text-left" aria-label={confirm.title}>
          <div className="flex flex-col gap-4 whitespace-normal font-normal">
            <h2 className="t-h3">{confirm.title}</h2>
            {typeof confirm.body === "string" ? <p>{confirm.body}</p> : confirm.body}
            <div className="mt-2 flex flex-wrap gap-3">
              <Button
                variant={confirm.danger === false ? "main" : "bad"}
                className="flex-1"
                disabled={action.isPending}
                onClick={start}
              >
                {action.isPending ? "One moment…" : confirm.yes}
              </Button>
              <Button variant="quiet" className="flex-1" onClick={() => dialog.current.close()}>
                {confirm.no ?? "Go back"}
              </Button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
};

export default ActionButton;
