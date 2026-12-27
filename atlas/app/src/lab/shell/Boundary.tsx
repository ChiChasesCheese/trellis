import { Component, type ComponentChildren } from "preact";
import { useL } from "../kernel/hooks";

interface Props {
  /** when this changes, the part gets another chance */
  of: string;
  children: ComponentChildren;
}
/** A part that throws takes down its own slot, not the page: the bar, the keys and the other parts go on. */
export class Boundary extends Component<Props, { broken: string | null }> {
  state = { broken: null as string | null };
  componentDidCatch(e: unknown) {
    console.error(e);
    this.setState({ broken: this.props.of });
  }
  render({ of, children }: Props) {
    return this.state.broken === of ? <Sorry again={() => this.setState({ broken: null })} /> : children;
  }
}
function Sorry({ again }: { again: () => void }) {
  const l = useL();
  return (
    <div class="stage-note" role="alert">
      <p>{l("这个模块出错了，其他部分不受影响。", "This part failed. The rest of the page still works.")}</p>
      <button class="btn" onClick={again}>{l("再试一次", "Try again")}</button>
    </div>
  );
}
