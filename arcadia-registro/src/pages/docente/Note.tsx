import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import type { Studente } from '@/types'

interface Assignment {
  id: string
  id_classe: string
  classi?: { id: string; nome: string }
}

interface AnnotazioneRecord {
  id: string
  testo: string
  tipo: string
  created_at: string
  studenti?: { nome: string; cognome: string }
}

interface LezioneHistory {
  id: string
  data: string
  argomento: string
  classi?: { nome: string }
  materie?: { nome: string }
}

export default function Note() {
  const { profile } = useAuth()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [selectedClassId, setSelectedClassId] = useState('')
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [students, setStudents] = useState<Studente[]>([])
  const [tipo, setTipo] = useState('disciplinare')
  const [testo, setTesto] = useState('')
  const [notes, setNotes] = useState<AnnotazioneRecord[]>([])
  const [history, setHistory] = useState<LezioneHistory[]>([])

  useEffect(() => {
    if (profile?.id) {
      fetchAssignments(profile.id)
      fetchHistory(profile.id)
      fetchNotes(profile.id)
    }
  }, [profile])

  useEffect(() => {
    if (selectedClassId) {
      fetchStudents(selectedClassId)
    }
  }, [selectedClassId])

  const fetchAssignments = async (docenteId: string) => {
    const { data, error } = await supabase
      .from('docenti_classi_materie')
      .select('id,id_classe,classi(id,nome)')
      .eq('id_docente', docenteId)

    if (error) {
      console.error('Errore caricamento assegnazioni:', error)
      return
    }

    const assignmentData = data || []
    setAssignments(assignmentData)
    if (assignmentData.length > 0) {
      setSelectedClassId(assignmentData[0].id_classe)
    }
  }

  const fetchStudents = async (classeId: string) => {
    const { data, error } = await supabase
      .from('studenti')
      .select('*')
      .eq('id_classe', classeId)
      .order('cognome', { ascending: true })

    if (error) {
      console.error('Errore caricamento studenti:', error)
      return
    }

    const studentData = data || []
    setStudents(studentData)
    if (studentData.length > 0) {
      setSelectedStudentId(studentData[0].id)
    }
  }

  const fetchNotes = async (docenteId: string) => {
    const { data, error } = await supabase
      .from('annotazioni')
      .select('id,testo,tipo,created_at,studenti(nome,cognome)')
      .eq('id_docente', docenteId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Errore caricamento note:', error)
      return
    }

    const normalized = (data || []).map((item: any) => ({
      id: item.id,
      testo: item.testo,
      tipo: item.tipo,
      created_at: item.created_at,
      studenti: Array.isArray(item.studenti) ? item.studenti[0] : item.studenti
    }))

    setNotes(normalized)
  }

  const fetchHistory = async (docenteId: string) => {
    const { data, error } = await supabase
      .from('lezioni')
      .select('id,data,argomento,classi(nome),materie(nome)')
      .eq('id_docente', docenteId)
      .order('data', { ascending: false })
      .limit(10)

    if (error) {
      console.error('Errore caricamento storico lezioni:', error)
      return
    }

    const normalized = (data || []).map((item: any) => ({
      id: item.id,
      data: item.data,
      argomento: item.argomento,
      classi: Array.isArray(item.classi) ? item.classi[0] : item.classi,
      materie: Array.isArray(item.materie) ? item.materie[0] : item.materie
    }))

    setHistory(normalized)
  }

  const handleAddNote = async () => {
    if (!profile?.id || !selectedStudentId || !testo) return

    const { error } = await supabase.from('annotazioni').insert([
      {
        id_studente: selectedStudentId,
        id_docente: profile.id,
        tipo,
        testo
      }
    ])

    if (error) {
      console.error('Errore salvataggio nota:', error)
      return
    }

    setTesto('')
    fetchNotes(profile.id)
  }

  const classOptions = assignments
    .map((item) => item.classi)
    .filter((value): value is { id: string; nome: string } => Boolean(value))
    .reduce((acc, current) => {
      if (!acc.find((item) => item.id === current.id)) acc.push(current)
      return acc
    }, [] as Array<{ id: string; nome: string }>)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Note Disciplinari</h1>
        <p className="text-slate-600">Aggiungi osservazioni sul profilo dello studente e consulta lo storico delle lezioni.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Aggiungi una nota</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <Label htmlFor="classe">Classe</Label>
              <Select value={selectedClassId} onValueChange={(value) => setSelectedClassId(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona classe" />
                </SelectTrigger>
                <SelectContent>
                  {classOptions.map((classe) => (
                    <SelectItem key={classe.id} value={classe.id}>{classe.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="studente">Studente</Label>
              <Select value={selectedStudentId} onValueChange={(value) => setSelectedStudentId(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona studente" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>{student.nome} {student.cognome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <Label htmlFor="tipo">Tipo di nota</Label>
              <Select value={tipo} onValueChange={(value) => setTipo(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="disciplinare">Disciplinare</SelectItem>
                  <SelectItem value="osservazione">Osservazione</SelectItem>
                  <SelectItem value="amministrativa">Amministrativa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="testo">Nota</Label>
              <Textarea id="testo" value={testo} onChange={(e) => setTesto(e.target.value)} rows={5} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleAddNote}>Salva nota</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Storico note</CardTitle>
          </CardHeader>
          <CardContent>
            {notes.length === 0 ? (
              <p className="text-slate-600">Nessuna annotazione ancora inserita.</p>
            ) : (
              <div className="space-y-4">
                {notes.map((note) => (
                  <div key={note.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="font-semibold">{note.studenti?.nome} {note.studenti?.cognome}</div>
                    <div className="text-slate-500">{note.tipo}</div>
                    <p className="mt-2 text-slate-700">{note.testo}</p>
                    <div className="mt-2 text-xs text-slate-500">{new Date(note.created_at).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Storico lezioni</CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <p className="text-slate-600">Nessuna lezione recente disponibile.</p>
            ) : (
              <div className="space-y-4">
                {history.map((lesson) => (
                  <div key={lesson.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="text-sm text-slate-500">{lesson.data}</div>
                    <div className="font-semibold">{lesson.classi?.nome || 'Classe'} - {lesson.materie?.nome || 'Materia'}</div>
                    <div className="text-slate-600">{lesson.argomento || 'Argomento non disponibile'}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
