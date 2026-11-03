# GreenBasket

Local-produce market backed by PostgreSQL. The catalog exposes current inventory; checkout validates quantities, locks inventory rows, calculates the total on the server, and persists the customer’s order. Customers can review or cancel their own received orders.

- **Demo route:** `/projects/greenbasket/`
- **API:** Spring Boot / Java 17, port `8086`
- **Schema:** `greenbasket`

Start PostgreSQL and build the Maven reactor using [projects/README.md](../README.md), then run from the portfolio root:

```powershell
mvn -f projects/pom.xml -pl greenbasket/backend spring-boot:run
```

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/produce?q=&category=` — public searchable inventory
- `POST /api/orders` — authenticated checkout with `{ "items": [{ "produceId": 1, "quantity": 2 }] }`
- `GET /api/orders` — current customer’s order history
- `PATCH /api/orders/{id}/cancel` — cancel an owned order and return inventory
