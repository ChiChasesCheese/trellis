import type { HomeProps } from "../../kernel/protocol";
import "./plain.css";

export default function Plain({ atlas, href }: HomeProps) {
  return (
    <main class="plainhome">
      <h1>{atlas.site.title}</h1>
      <ul>
        {atlas.index.domains.map((d) => (
          <li key={d.id}>
            <a href={href({ do: "map", domain: d.id })}>{d.title}</a> <small>{d.studied ?? 0} / {d.cards}</small>
          </li>
        ))}
      </ul>
    </main>
  );
}
