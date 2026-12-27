/** A name without its glosses: 「日志（journal）」 is 「日志」. For places too narrow for the whole of it, so that none is ever
 * cut inside a bracket. The full name belongs in the title or the label. */
export const short = (name: string): string =>
  name.replace(/`|\*\*/g, "").replace(/（[^（）]*）|(?<=[\s\u3400-\u9fff])\([^()]*\)/g, "").replace(/\s+/g, " ").trim() || name;
