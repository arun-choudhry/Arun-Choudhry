CREATE TABLE store_favorites (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL,
  CONSTRAINT uq_store_favorite_user_product UNIQUE(user_id,product_id)
);
CREATE INDEX idx_store_favorites_user ON store_favorites(user_id,created_at DESC);
