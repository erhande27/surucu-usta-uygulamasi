-- Cloudflare D1 şeması: kullanıcı önerileri "bekliyor", yönetici onaylayınca "onayli" olur.
CREATE TABLE IF NOT EXISTS ustalar (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  durum      TEXT    NOT NULL DEFAULT 'bekliyor' CHECK (durum IN ('bekliyor', 'onayli')),
  tur        TEXT    NOT NULL CHECK (tur IN ('usta', 'servis')),
  ad         TEXT    NOT NULL,
  tel        TEXT    NOT NULL,
  wp         TEXT    NOT NULL,
  araclar    TEXT    NOT NULL,  -- JSON dizisi: ["otomobil","otobus"]
  markalar   TEXT    NOT NULL,  -- JSON dizisi: ["Fiat","Tofaş"] (boş = tüm markalar)
  uzmanlik   TEXT    NOT NULL,  -- JSON dizisi: ["mekanik","elektrikli"]
  ip_hash    TEXT,
  olusturma  TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ustalar_durum ON ustalar (durum);
CREATE INDEX IF NOT EXISTS idx_ustalar_ip ON ustalar (ip_hash, olusturma);
