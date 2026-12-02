# Sagaz

A TypeScript library for running **sagas** — multi-step workflows that roll
completed work back through compensating actions when a step fails — over
**Redis** with **BullMQ**. Orchestrated, durable, and parallel by default.

> **Status: 0.x, pre-release.** The API below is the decided design (see
> [`docs/`](./docs/plan.md)); the implementation is in progress. Expect
> breakage until 1.0.

## Development

- Install dependencies:

```bash
vp install
```

- Run the unit tests:

```bash
vp test
```

- Build the library:

```bash
vp pack
```

## Usage

```sh
npm install sagaz
# peer dependency — bring your own Redis client:
npm install redis
```

Requires Node ≥ 22 and TypeScript ≥ 5.4.

### Define a Saga

Each Step is its own value. `dependsOn` references the step **values**, which is
what makes `deps` typed and catches dependency cycles at compile time.

```ts
import { defineStep, defineSaga } from "sagaz";

type OrderInput = { orderId: string };

export const reserveStock = defineStep({
  id: "reserveStock",
  dependsOn: [],
  execute: (input: OrderInput) => ({ reservationId: "…" }),
  compensate: (input: OrderInput, _deps, output) => {
    /* release output.reservationId */
  },
});

export const charge = defineStep({
  id: "charge",
  dependsOn: [reserveStock], // the value, not the string
  execute: (input: OrderInput, deps) => {
    deps.reserveStock.reservationId; // ✅ typed from reserveStock's output
    return { chargeId: "…" };
  },
  compensate: (input, deps, output) => {
    /* refund output.chargeId */
  },
});

export const orderCheckout = defineSaga<OrderInput>({
  id: "order-checkout",
  steps: [reserveStock, charge],
});
```

### Run it

```ts
import { createSagaz } from "sagaz";

const sagaz = createSagaz({ connection: { url: "redis://localhost:6379" } });

// producer — enqueue and return immediately
const { runId } = await sagaz.startRun(orderCheckout, { orderId: "o1" });

// worker — its own process, bound to one Saga
const worker = sagaz.createWorker(orderCheckout, { concurrency: 10 });

// observe — status read
const run = await sagaz.getRun(runId);
// { status: 'running', steps: [{ id: 'reserveStock', status: 'succeeded' }, …] }
```

If a Step fails, every already-succeeded Step is compensated in reverse-finish
order and the Run ends `failed`. Steps run **continuously in parallel** — each
fires the moment its own dependencies finish.

### Testing without Redis

```ts
import { createSagaz } from "sagaz";
import { InMemoryTransport, InMemoryStateStore } from "sagaz/testing";
```

The in-memory fakes let you unit-test sagas with no external services.

## License

MIT
