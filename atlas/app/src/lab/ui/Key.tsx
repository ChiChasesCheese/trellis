import { keycaps } from "../kernel/commands";
import "./Key.css";
/** Key hints. Hidden from screen readers (the button's name says what it does) and on devices without a hover pointer. */
export const Key = ({ of }: { of: string }) => (
  <span class="keys" aria-hidden="true">
    {keycaps(of).map((k, i) => (
      <kbd key={i}>{k}</kbd>
    ))}
  </span>
);
