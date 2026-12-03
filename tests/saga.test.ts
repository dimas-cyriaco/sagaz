import { describe, expect, it } from "vite-plus/test";
import { Saga, Step } from "../src/saga.ts";

describe("Saga", () => {
  it("runs the step", async () => {
    let storage: number | undefined = undefined;

    const firstStep = new Step<number>("reserveStock", (input: number) => {
      storage = input;
      return true;
    });

    const saga = new Saga<number>("mySaga", [firstStep]);

    saga.run(42);

    expect(storage).toBeDefined();
  });
});
