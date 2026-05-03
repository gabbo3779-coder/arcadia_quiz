-- Arcadia Registro Database Schema
-- Supabase PostgreSQL Script

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Core Tables

-- Profiles table extending auth.users
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  nome TEXT NOT NULL,
  cognome TEXT NOT NULL,
  ruolo TEXT NOT NULL CHECK (ruolo IN ('admin', 'docente', 'genitore')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nome, cognome, ruolo)
  VALUES (NEW.id, NEW.email, '', '', 'genitore'); -- Default role, update as needed
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Anagrafica Tables

CREATE TABLE classi (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nome TEXT NOT NULL,
  anno_scolastico TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE studenti (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nome TEXT NOT NULL,
  cognome TEXT NOT NULL,
  id_classe UUID REFERENCES classi(id) ON DELETE CASCADE,
  id_genitore UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE materie (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nome TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE docenti_classi_materie (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  id_docente UUID REFERENCES profiles(id) ON DELETE CASCADE,
  id_classe UUID REFERENCES classi(id) ON DELETE CASCADE,
  id_materia UUID REFERENCES materie(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(id_docente, id_classe, id_materia)
);

-- Didattica Tables

CREATE TABLE lezioni (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  data DATE NOT NULL,
  id_classe UUID REFERENCES classi(id) ON DELETE CASCADE,
  id_materia UUID REFERENCES materie(id) ON DELETE CASCADE,
  id_docente UUID REFERENCES profiles(id) ON DELETE CASCADE,
  argomento TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE presenze (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  id_lezione UUID REFERENCES lezioni(id) ON DELETE CASCADE,
  id_studente UUID REFERENCES studenti(id) ON DELETE CASCADE,
  stato TEXT NOT NULL CHECK (stato IN ('presente', 'assente', 'ritardo', 'giustificato')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE voti (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  id_studente UUID REFERENCES studenti(id) ON DELETE CASCADE,
  id_materia UUID REFERENCES materie(id) ON DELETE CASCADE,
  id_docente UUID REFERENCES profiles(id) ON DELETE CASCADE,
  valore DECIMAL(4,2) NOT NULL CHECK (valore >= 0 AND valore <= 10),
  tipo TEXT NOT NULL CHECK (tipo IN ('scritto', 'orale', 'pratico')),
  data DATE NOT NULL,
  commento TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE annotazioni (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  id_studente UUID REFERENCES studenti(id) ON DELETE CASCADE,
  id_docente UUID REFERENCES profiles(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('disciplinare', 'osservazione', 'amministrativa')),
  testo TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Amministrazione & Comunicazione Tables

CREATE TABLE giustificazioni (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  id_studente UUID REFERENCES studenti(id) ON DELETE CASCADE,
  id_genitore UUID REFERENCES profiles(id) ON DELETE CASCADE,
  data_assenza DATE NOT NULL,
  motivo TEXT,
  stato TEXT NOT NULL DEFAULT 'in attesa' CHECK (stato IN ('in attesa', 'approvata')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE rette (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  id_studente UUID REFERENCES studenti(id) ON DELETE CASCADE,
  importo DECIMAL(10,2) NOT NULL,
  scadenza DATE NOT NULL,
  stato_pagamento TEXT NOT NULL DEFAULT 'in attesa' CHECK (stato_pagamento IN ('pagato', 'in attesa', 'scaduto')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE comunicazioni (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  titolo TEXT NOT NULL,
  contenuto TEXT NOT NULL,
  target TEXT NOT NULL CHECK (target IN ('tutti', 'docenti', 'genitori')),
  data_invio TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_classi_updated_at BEFORE UPDATE ON classi FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_studenti_updated_at BEFORE UPDATE ON studenti FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_materie_updated_at BEFORE UPDATE ON materie FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_docenti_classi_materie_updated_at BEFORE UPDATE ON docenti_classi_materie FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_lezioni_updated_at BEFORE UPDATE ON lezioni FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_presenze_updated_at BEFORE UPDATE ON presenze FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_voti_updated_at BEFORE UPDATE ON voti FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_annotazioni_updated_at BEFORE UPDATE ON annotazioni FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_giustificazioni_updated_at BEFORE UPDATE ON giustificazioni FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rette_updated_at BEFORE UPDATE ON rette FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_comunicazioni_updated_at BEFORE UPDATE ON comunicazioni FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS)

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classi ENABLE ROW LEVEL SECURITY;
ALTER TABLE studenti ENABLE ROW LEVEL SECURITY;
ALTER TABLE materie ENABLE ROW LEVEL SECURITY;
ALTER TABLE docenti_classi_materie ENABLE ROW LEVEL SECURITY;
ALTER TABLE lezioni ENABLE ROW LEVEL SECURITY;
ALTER TABLE presenze ENABLE ROW LEVEL SECURITY;
ALTER TABLE voti ENABLE ROW LEVEL SECURITY;
ALTER TABLE giustificazioni ENABLE ROW LEVEL SECURITY;
ALTER TABLE rette ENABLE ROW LEVEL SECURITY;
ALTER TABLE comunicazioni ENABLE ROW LEVEL SECURITY;
ALTER TABLE annotazioni ENABLE ROW LEVEL SECURITY;

-- Helper function to get user role
CREATE OR REPLACE FUNCTION auth.user_role()
RETURNS TEXT AS $$
  SELECT ruolo FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can do everything on profiles" ON profiles FOR ALL USING (auth.user_role() = 'admin');

-- Classi policies
CREATE POLICY "Admins can do everything on classi" ON classi FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Docenti can view classi they teach" ON classi FOR SELECT USING (
  auth.user_role() = 'docente' AND EXISTS (
    SELECT 1 FROM docenti_classi_materie WHERE id_docente = auth.uid() AND id_classe = classi.id
  )
);
CREATE POLICY "Genitori can view classi of their children" ON classi FOR SELECT USING (
  auth.user_role() = 'genitore' AND EXISTS (
    SELECT 1 FROM studenti WHERE id_genitore = auth.uid() AND id_classe = classi.id
  )
);

-- Studenti policies
CREATE POLICY "Admins can do everything on studenti" ON studenti FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Docenti can view studenti in their classes" ON studenti FOR SELECT USING (
  auth.user_role() = 'docente' AND EXISTS (
    SELECT 1 FROM docenti_classi_materie WHERE id_docente = auth.uid() AND id_classe = studenti.id_classe
  )
);
CREATE POLICY "Genitori can view own children" ON studenti FOR SELECT USING (
  auth.user_role() = 'genitore' AND id_genitore = auth.uid()
);

-- Materie policies
CREATE POLICY "Admins can do everything on materie" ON materie FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Docenti can view materie they teach" ON materie FOR SELECT USING (
  auth.user_role() = 'docente' AND EXISTS (
    SELECT 1 FROM docenti_classi_materie WHERE id_docente = auth.uid() AND id_materia = materie.id
  )
);
CREATE POLICY "Genitori can view materie of their children" ON materie FOR SELECT USING (
  auth.user_role() = 'genitore' AND EXISTS (
    SELECT 1 FROM studenti s JOIN docenti_classi_materie dcm ON s.id_classe = dcm.id_classe WHERE s.id_genitore = auth.uid() AND dcm.id_materia = materie.id
  )
);

-- Docenti_classi_materie policies
CREATE POLICY "Admins can do everything on docenti_classi_materie" ON docenti_classi_materie FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Docenti can view their assignments" ON docenti_classi_materie FOR SELECT USING (
  auth.user_role() = 'docente' AND id_docente = auth.uid()
);

-- Lezioni policies
CREATE POLICY "Admins can do everything on lezioni" ON lezioni FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Docenti can manage lezioni they teach" ON lezioni FOR ALL USING (
  auth.user_role() = 'docente' AND id_docente = auth.uid()
);
CREATE POLICY "Genitori can view lezioni of their children" ON lezioni FOR SELECT USING (
  auth.user_role() = 'genitore' AND EXISTS (
    SELECT 1 FROM studenti WHERE id_genitore = auth.uid() AND id_classe = lezioni.id_classe
  )
);

-- Presenze policies
CREATE POLICY "Admins can do everything on presenze" ON presenze FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Docenti can manage presenze in their lessons" ON presenze FOR ALL USING (
  auth.user_role() = 'docente' AND EXISTS (
    SELECT 1 FROM lezioni WHERE id = presenze.id_lezione AND id_docente = auth.uid()
  )
);
CREATE POLICY "Genitori can view presenze of their children" ON presenze FOR SELECT USING (
  auth.user_role() = 'genitore' AND id_studente IN (
    SELECT id FROM studenti WHERE id_genitore = auth.uid()
  )
);

-- Voti policies
CREATE POLICY "Admins can do everything on voti" ON voti FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Docenti can manage voti they give" ON voti FOR ALL USING (
  auth.user_role() = 'docente' AND id_docente = auth.uid()
);
CREATE POLICY "Genitori can view voti of their children" ON voti FOR SELECT USING (
  auth.user_role() = 'genitore' AND id_studente IN (
    SELECT id FROM studenti WHERE id_genitore = auth.uid()
  )
);

-- Annotazioni policies
CREATE POLICY "Admins can do everything on annotazioni" ON annotazioni FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Docenti can manage annotazioni for their students" ON annotazioni FOR ALL USING (
  auth.user_role() = 'docente' AND id_docente = auth.uid()
);
CREATE POLICY "Genitori can view annotazioni of their children" ON annotazioni FOR SELECT USING (
  auth.user_role() = 'genitore' AND id_studente IN (
    SELECT id FROM studenti WHERE id_genitore = auth.uid()
  )
);

-- Giustificazioni policies
CREATE POLICY "Admins can do everything on giustificazioni" ON giustificazioni FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Genitori can manage giustificazioni for their children" ON giustificazioni FOR ALL USING (
  auth.user_role() = 'genitore' AND id_genitore = auth.uid()
);
CREATE POLICY "Docenti can view giustificazioni in their classes" ON giustificazioni FOR SELECT USING (
  auth.user_role() = 'docente' AND EXISTS (
    SELECT 1 FROM studenti WHERE id = giustificazioni.id_studente AND id_classe IN (
      SELECT id_classe FROM docenti_classi_materie WHERE id_docente = auth.uid()
    )
  )
);

-- Rette policies
CREATE POLICY "Admins can do everything on rette" ON rette FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Genitori can view rette of their children" ON rette FOR SELECT USING (
  auth.user_role() = 'genitore' AND id_studente IN (
    SELECT id FROM studenti WHERE id_genitore = auth.uid()
  )
);

-- Comunicazioni policies
CREATE POLICY "Admins can do everything on comunicazioni" ON comunicazioni FOR ALL USING (auth.user_role() = 'admin');
CREATE POLICY "Docenti can view comunicazioni for docenti or tutti" ON comunicazioni FOR SELECT USING (
  auth.user_role() = 'docente' AND (target = 'docenti' OR target = 'tutti')
);
CREATE POLICY "Genitori can view comunicazioni for genitori or tutti" ON comunicazioni FOR SELECT USING (
  auth.user_role() = 'genitore' AND (target = 'genitori' OR target = 'tutti')
);