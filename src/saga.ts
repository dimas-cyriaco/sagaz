export class Step<T> {
  constructor(
    public readonly id: string,
    public readonly execute: (input: T) => boolean,
    public readonly dependsOn?: Step<T>,
  ) {}
}

export class Saga<T> {
  constructor(
    public readonly id: string,
    public readonly steps: Step<T>[],
  ) {}

  public run(input: T): void {
    // TODO:
    // find non blocked steps
    // execute non-blocked steps
    // use some DAG lib, or implement our own?

    this.steps.forEach((step) => {
      step.execute(input);
    });
  }
}
