-- Farview database schema (SQLite)
PRAGMA foreign_keys = ON;

CREATE TABLE destinations (
  code      TEXT PRIMARY KEY,
  name      TEXT NOT NULL,
  country   TEXT NOT NULL,
  region    TEXT NOT NULL CHECK (region IN ('Europe','Asia','Americas','Africa','Oceania')),
  lat       REAL NOT NULL,
  lon       REAL NOT NULL,
  daily_cost INTEGER NOT NULL CHECK (daily_cost > 0),
  blurb     TEXT
);

CREATE TABLE tags (
  destination_code TEXT NOT NULL REFERENCES destinations(code),
  tag              TEXT NOT NULL,
  PRIMARY KEY (destination_code, tag)
);

CREATE TABLE fares (
  destination_code TEXT NOT NULL REFERENCES destinations(code),
  month   INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  fare    INTEGER NOT NULL CHECK (fare > 0),
  airline TEXT NOT NULL,
  stops   INTEGER NOT NULL CHECK (stops >= 0),
  PRIMARY KEY (destination_code, month)
);

CREATE TABLE climate (
  destination_code TEXT NOT NULL REFERENCES destinations(code),
  month     INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  temp_c    INTEGER NOT NULL,
  rain_days INTEGER,
  PRIMARY KEY (destination_code, month)
);

-- The main search filters fares by month and fare ceiling.
CREATE INDEX idx_fares_month_fare ON fares (month, fare);
CREATE INDEX idx_destinations_region ON destinations (region);
