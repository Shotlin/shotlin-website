CREATE TABLE IF NOT EXISTS fullmart_quotes (
  request_id UUID PRIMARY KEY,
  pdf_token TEXT NOT NULL UNIQUE,
  snapshot JSONB NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS fullmart_quote_demo ON fullmart_quotes ((snapshot->>'demoToken'));
CREATE UNIQUE INDEX IF NOT EXISTS fullmart_quote_number ON fullmart_quotes ((snapshot->>'quoteNumber'));

CREATE UNIQUE INDEX IF NOT EXISTS fullmart_quote_slug ON fullmart_quotes ((snapshot->>'demoSlug'));
