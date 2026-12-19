# Fieldwork • E-commerce DevOps lab

A self-contained Node.js storefront for testing order retries and automated delivery. This edition contains the standalone shop on port 4173. It omits the separate Studio application and private lab history. The demonstration uses simulated orders and no payments.

## Run locally

With Node 24, execute the following from this directory.

```sh
node --test tests/shop.test.js tests/cart.test.js
node backend/server.js
```

Open http://127.0.0.1:4173 and add two canvas totes. The displayed total should be INR 980. Completing checkout returns a demo receipt. Use Ctrl+C to stop. Windows PowerShell users can run `.\Start.ps1` for both steps.

With Docker Compose, run `docker compose up --build --wait` and visit the same URL. Stop with `docker compose down`.

## API verification

| Route | Expected result |
|---|---|
| GET /health | HTTP 200 and an ok status |
| GET /api/items | Four catalog entries |
| POST /api/orders | HTTP 201 for the first valid order |
| GET /metrics | Request, error and order counts |

Send JSON with the application/json content type to the order endpoint.

```json
{"cart":{"01":2},"key":"example-order-001"}
```

Replaying the same cart and key returns HTTP 200 with the original receipt. Reusing that key with a different quantity returns HTTP 409. Invalid quantities return HTTP 400. The server calculates prices from the catalog. Orders disappear on restart because storage is in memory. A multi-replica deployment would require a durable shared idempotency store.

## Delivery

GitHub Actions tests a Compose checkout, PowerShell startup and temporary Kubernetes deployment. The KIND lab uses one replica, a non-root container, health probes, a read-only root filesystem and a ClusterIP service. To reproduce it with Docker, KIND, kubectl and PowerShell, run `.\deploy\Test-Kind.ps1`. It creates an isolated cluster and removes it on completion.

The Jenkinsfile is an optional pipeline definition for a Linux agent with Docker and Node. It stages locally and requires approval before tagging. No cloud infrastructure is created. Live Azure deployment, Azure cost estimates and Jenkins execution are outside this local demonstration.
