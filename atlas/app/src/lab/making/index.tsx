import type { HomeProps } from "../kernel/protocol";
import type { Recipe, Shelf } from "../kernel/recipe";
import { useL } from "../kernel/hooks";
import { Bench } from "./bench/Bench";
import { Asked } from "./Asked";
import { Replays } from "./replay/Replays";
import { Repo, repoOf } from "./Source";
import { Table } from "./table/Table";
import "./making.css";

/** A page may not import parts either, so the shell hands it the shelf. */
export interface MakingProps extends HomeProps {
  shelf: Shelf;
  recipe: Recipe;
}

export default function Making({ atlas, shelf, recipe }: MakingProps) {
  const l = useL();
  const who = atlas.site.author?.name ?? l("站长", "The owner");
  const repo = repoOf(atlas.site);
  return (
    <Repo.Provider value={repo}>
      <main class="making">
        <header class="making-top">
          <h1>{l("怎么做出来的", "How it is made")}</h1>
          <p>
            {l(
              `这个网站的代码是编程智能体（主要是 Claude Opus 5.6）写的，不是 ${who} 手写的。${who} 定方向，否掉不行的做法，最后用哪几种零件也由本人挑。一个主会话写合同、外壳和任务说明，每一份交付都在浏览器里打开检查。其他智能体做零件，各用各的工作树，同时三到四个。`,
              `Coding agents (mostly Claude Opus 5.6) wrote the code of this site; ${who} did not write it by hand. ${who} sets the direction, turns down what does not work, and has the last word on which parts stay. One main session wrote the contract, the shell and the briefs, and opened every hand-in in a browser. Other agents built the parts, each in its own git worktree, three or four at a time.`,
            )}
          </p>
          {repo && (
            <p>
              <a href={repo}>{l("源码", "Source code")}</a>
              <a href={`${repo}/tree/main/docs/adr`}>{l("重要决定，连同没选的方案", "Decisions, with the options not taken")}</a>
            </p>
          )}
        </header>
        <Bench atlas={atlas} shelf={shelf} recipe={recipe} />
        <Table lang={atlas.lang} shelf={shelf} />
        <Replays atlas={atlas} />
        <Asked />
      </main>
    </Repo.Provider>
  );
}
