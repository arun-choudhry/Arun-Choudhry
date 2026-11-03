# ShopSphere

Storefront with a PostgreSQL catalog, live stock counts, account favorites, and persisted orders. Checkout locks product rows, validates available quantity, calculates totals on the server, and updates inventory in one transaction. Customers can cancel a placed order and return its stock.

- **Demo route:** `/projects/shopsphere/`
- **API:** Spring Boot / Java 17, port `8081`
- **Schema:** `shopsphere`

Start PostgreSQL and build the Maven reactor using [projects/README.md](../README.md), then run from the portfolio root:

```powershell
mvn -f projects/pom.xml -pl shopsphere/backend spring-boot:run
```

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/verification/resend`, `GET /api/auth/verify`, `GET /api/auth/me`
- `GET /api/products?q=&category=` — public product search and stock
- `GET /api/admin/products`, `POST /api/admin/products`, `PATCH /api/admin/products/{id}` — administrator-only catalog management
- `GET /api/favorites`, `PUT /api/favorites/{productId}`, `DELETE /api/favorites/{productId}`
- `POST /api/orders` — authenticated checkout with `{ "items": [{ "productId": 1, "quantity": 2 }] }`
- `GET /api/orders`, `PATCH /api/orders/{id}/cancel` — account-owned order history and cancellation
