export type Ruolo = 'admin' | 'docente' | 'genitore'

export interface Profilo {
  id: string
  email: string
  ruolo: Ruolo
  nome: string
  cognome: string
  created_at: string
  updated_at: string
}

export interface Classe {
  id: string
  nome: string
  anno_scolastico: string
  created_at: string
  updated_at: string
}

export interface Studente {
  id: string
  nome: string
  cognome: string
  id_classe: string
  id_genitore?: string
  created_at: string
  updated_at: string
}

export interface Materia {
  id: string
  nome: string
  created_at: string
  updated_at: string
}

export interface DocenteClasseMateria {
  id: string
  id_docente: string
  id_classe: string
  id_materia: string
  created_at: string
  updated_at: string
}

export interface Lezione {
  id: string
  data: string
  id_classe: string
  id_materia: string
  id_docente: string
  argomento?: string
  created_at: string
  updated_at: string
}

export type StatoPresenza = 'presente' | 'assente' | 'ritardo' | 'giustificato'

export interface Presenza {
  id: string
  id_lezione: string
  id_studente: string
  stato: StatoPresenza
  created_at: string
  updated_at: string
}

export type TipoVoto = 'scritto' | 'orale' | 'pratico'

export interface Voto {
  id: string
  id_studente: string
  id_materia: string
  id_docente: string
  valore: number
  tipo: TipoVoto
  data: string
  commento?: string
  created_at: string
  updated_at: string
}

export interface Annotazione {
  id: string
  id_studente: string
  id_docente: string
  tipo: 'disciplinare' | 'osservazione' | 'amministrativa'
  testo: string
  created_at: string
  updated_at: string
}

export type StatoGiustificazione = 'in attesa' | 'approvata'

export interface Giustificazione {
  id: string
  id_studente: string
  id_genitore: string
  data_assenza: string
  motivo?: string
  stato: StatoGiustificazione
  created_at: string
  updated_at: string
}

export type StatoPagamento = 'pagato' | 'in attesa' | 'scaduto'

export interface Retta {
  id: string
  id_studente: string
  importo: number
  scadenza: string
  stato_pagamento: StatoPagamento
  created_at: string
  updated_at: string
}

export type TargetComunicazione = 'tutti' | 'docenti' | 'genitori'

export interface Comunicazione {
  id: string
  titolo: string
  contenuto: string
  target: TargetComunicazione
  data_invio: string
  created_at: string
  updated_at: string
}