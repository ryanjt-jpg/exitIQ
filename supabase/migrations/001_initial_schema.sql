CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  api_key TEXT UNIQUE DEFAULT gen_random_uuid()::text,
  domains TEXT[] DEFAULT '{}',
  stripe_id TEXT,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','starter','growth')),
  digest_emails TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  session_id TEXT UNIQUE DEFAULT gen_random_uuid()::text,
  messages JSONB NOT NULL DEFAULT '[]',
  summary TEXT,
  themes TEXT[] DEFAULT '{}',
  sentiment TEXT CHECK (sentiment IN ('positive','neutral','negative')),
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE digests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  week_of DATE NOT NULL,
  content TEXT NOT NULL,
  top_themes JSONB DEFAULT '[]',
  sent_stats JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE digests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "org_owner_only" ON organizations
  USING (auth.uid() = user_id);

CREATE POLICY "org_interviews" ON interviews
  USING (org_id IN (SELECT id FROM organizations WHERE user_id = auth.uid()));

CREATE POLICY "org_digests" ON digests
  USING (org_id IN (SELECT id FROM organizations WHERE user_id = auth.uid()));

CREATE INDEX idx_interviews_org_created ON interviews (org_id, created_at DESC);
CREATE INDEX idx_interviews_session ON interviews (session_id);
CREATE INDEX idx_digests_org_week ON digests (org_id, week_of DESC);
