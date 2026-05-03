import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import type { Studente, StatoPresenza } from '@/types'

interface Assignment {
  id: string
  id_classe: string
  id_materia: string
  classi?: { id: string; nome: string }
  materie?: { id: string; nome: string }
}

const attendanceStates: StatoPresenza[] = ['presente', 'assente', 'ritardo', 'giustificato']

export default function Registro() {
  const { profile } = useAuth()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [selectedClassId, setSelectedClassId] = useState('')
  const [selectedMateriaId, setSelectedMateriaId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [argomento, setArgomento] = useState('')
  const [students, setStudents] = useState<Studente[]>([])
  const [presenze, setPresenze] = useState<Record<string, StatoPresenza>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    if (profile?.id) {
      fetchAssignments(profile.id)
    }
  }, [profile?.id])

  useEffect(() => {
    if (selectedClassId) {
      fetchStudents(selectedClassId)
      const match = assignments.find((item) => item.id_classe === selectedClassId)
      if (match) {
        setSelectedMateriaId(match.id_materia)
      }
    }
  }, [selectedClassId, assignments])

  const fetchAssignments = async (docenteId: string) => {
    const { data, error } = await supabase
      .from('docenti_classi_materie')
      .select('id,id_classe,id_materia,classi(id,nome),materie(id,nome)')
      .eq('id_docente', docenteId)

    if (error) {
      console.error('Errore caricamento assegnazioni:', error)
      setError('Impossibile caricare le assegnazioni del docente.')
      return
    }

    const assignmentsData = data || []
    setAssignments(assignmentsData)

    if (assignmentsData.length > 0) {
      setSelectedClassId(assignmentsData[0].id_classe)
      setSelectedMateriaId(assignmentsData[0].id_materia)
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
      setError('Impossibile caricare gli studenti della classe selezionata.')
      return
    }

    const fetchedStudents = data || []
    setStudents(fetchedStudents)
    setPresenze(
      fetchedStudents.reduce((acc, studente) => {
        acc[studente.id] = 'presente'
        return acc
      }, {} as Record<string, StatoPresenza>)
    )
  }

  const classOptions = assignments
    .map((item) => item.classi)
    .filter((value): value is { id: string; nome: string } => Boolean(value))
    .reduce((acc, current) => {
      if (!acc.find((item) => item.id === current.id)) acc.push(current)
      return acc
    }, [] as Array<{ id: string; nome: string }>)

  const subjectOptions = assignments
    .filter((item) => item.id_classe === selectedClassId)
    .map((item) => item.materie)
    .filter((value): value is { id: string; nome: string } => Boolean(value))

  const handleStatusChange = (studentId: string, status: StatoPresenza) => {
    setPresenze((prev) => ({ ...prev, [studentId]: status }))
  }

  const handleCreateLesson = async () => {
    if (!profile?.id || !selectedClassId || !selectedMateriaId) {
      setError('Seleziona classe e materia prima di salvare.')
      return
    }

    setLoading(true)
    setError('')
    setSuccessMessage('')

    const { data: lessonData, error: lessonError } = await supabase
      .from('lezioni')
      .insert([
        {
          data: date,
          id_classe: selectedClassId,
          id_materia: selectedMateriaId,
          id_docente: profile.id,
          argomento
        }
      ])
      .select('id')
      .single()

    if (lessonError || !lessonData?.id) {
      console.error('Errore creazione lezione:', lessonError)
      setError('Errore durante la creazione della lezione.')
      setLoading(false)
      return
    }

    const presencePayload = students.map((student) => ({
      id_lezione: lessonData.id,
      id_studente: student.id,
      stato: presenze[student.id] || 'presente'
    }))

    const { error: presenceError } = await supabase.from('presenze').insert(presencePayload)
    if (presenceError) {
      console.error('Errore salvataggio presenze:', presenceError)
      setError('Errore durante il salvataggio delle presenze.')
      setLoading(false)
      return
    }

    setSuccessMessage('Lezione e presenze salvate con successo!')
    setArgomento('')
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Registro Giornaliero</h1>
        <p className="text-slate-600">Registra la lezione del giorno e traccia le presenze degli studenti.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dati lezione</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="classe">Classe</Label>
              <Select value={selectedClassId} onValueChange={(value) => setSelectedClassId(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona classe" />
                </SelectTrigger>
                <SelectContent>
                  {classOptions.map((classe) => (
                    <SelectItem key={classe.id} value={classe.id}>
                      {classe.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="materia">Materia</Label>
              <Select value={selectedMateriaId} onValueChange={(value) => setSelectedMateriaId(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona materia" />
                </SelectTrigger>
                <SelectContent>
                  {subjectOptions.map((materia) => (
                    <SelectItem key={materia.id} value={materia.id}>
                      {materia.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="data">Data</Label>
              <Input id="data" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          <div>
            <Label htmlFor="argomento">Argomento della lezione</Label>
            <Input
              id="argomento"
              value={argomento}
              onChange={(e) => setArgomento(e.target.value)}
              placeholder="Inserisci l'argomento della lezione"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            {error && <div className="rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800">{error}</div>}
            {successMessage && <div className="rounded-xl bg-green-100 px-4 py-3 text-sm text-green-800">{successMessage}</div>}
            <Button onClick={handleCreateLesson} disabled={loading}>
              {loading ? 'Salvataggio in corso...' : 'Salva Registro'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Presenze studenti</CardTitle>
        </CardHeader>
        <CardContent>
          {students.length === 0 ? (
            <p className="text-slate-600">Seleziona una classe per caricare gli studenti.</p>
          ) : (
            <div className="space-y-4">
              {students.map((student) => (
                <div key={student.id} className="grid gap-3 rounded-2xl border border-slate-200 p-4 md:grid-cols-3 md:items-center">
                  <div>
                    <div className="font-medium">{student.nome} {student.cognome}</div>
                    <div className="text-sm text-slate-500">
                      {classOptions.find((c) => c.id === student.id_classe)?.nome || 'Classe'}
                    </div>
                  </div>
                  <div className="md:col-span-2 flex flex-wrap gap-2">
                    {attendanceStates.map((state) => (
                      <Button
                        key={state}
                        variant={presenze[student.id] === state ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleStatusChange(student.id, state)}
                      >
                        {state}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
