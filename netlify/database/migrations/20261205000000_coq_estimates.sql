CREATE TABLE coq_estimates (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 owner_id text NOT NULL,
 owner_email text NOT NULL,
 inputs jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX coq_estimates_owner_created ON coq_estimates (owner_id, created_at DESC);
