import { useT } from "../strings";
import "./SkipLink.css";

/** The first stop of the page: past the header and the rail. The hash is the router's, so the jump is made here. */
export function SkipLink({ href }: { href: string }) {
  const t = useT();
  const jump = (e: Event) => {
    e.preventDefault();
    // whatever follows the rail in the document: the map's column, or the card where it comes first
    const to = document.querySelector<HTMLElement>(".app > :not(.rail)");
    to?.setAttribute("tabindex", "-1");
    to?.focus();
  };
  return (
    <a class="skip" href={href} onClick={jump}>
      {t.skipToContent}
    </a>
  );
}
