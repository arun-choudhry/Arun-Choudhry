CREATE TABLE produce (
  id BIGSERIAL PRIMARY KEY,
  sku VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  farm VARCHAR(120) NOT NULL,
  category VARCHAR(40) NOT NULL,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  unit VARCHAR(32) NOT NULL,
  description VARCHAR(240) NOT NULL,
  stock INTEGER NOT NULL CHECK (stock >= 0),
  available BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE market_orders (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES app_users(id),
  status VARCHAR(24) NOT NULL,
  total NUMERIC(10,2) NOT NULL CHECK (total >= 0),
  created_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE market_order_lines (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES market_orders(id) ON DELETE CASCADE,
  produce_id BIGINT NOT NULL REFERENCES produce(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0)
);
CREATE INDEX idx_market_orders_customer ON market_orders(customer_id,created_at DESC);
