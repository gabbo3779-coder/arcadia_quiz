import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import type { Studente, TipoVoto } from '@/types'

interface Assignment {
  id: string
  id_classe: string
  id_materia: string
  classi?: { id: string; nome: string } | Array<{ id: string; nome: string }>
  materie?: { id: string; nome: string } | Array<{ id: string; nome: string }>
}

interface VoteRecord {
  id: string
  id_studente: string
  id_materia: string
  id_docente: string
  valore: number
  tipo: TipoVoto
  data: string
  commento?: string
  studenti?: {
    id: string
    nome: string
    cognome: string
    id_classe: string
  }
}

export default function Voti() {
  const { profile } = useAuth()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [selectedClassId, setSelectedClassId] = useState('')
  const [selectedMateriaId, setSelectedMateriaId] = useState('')
  const [students, setStudents] = useState<Studente[]>([])
  const [votes, setVotes] = useState<VoteRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [activeStudent, setActiveStudent] = useState<Studente | null>(null)
  const [voteValue, setVoteValue] = useState('')
  const [voteTipo, setVoteTipo] = useState<TipoVoto>('scritto')
  const [voteDate, setVoteDate] = useState(new Date().toISOString().split('T')[0])
  const [voteComment, setVoteComment] = useState('')

  const normalizeRelation = <T,>(relation: T | T[] | undefined | null): T | undefined => {
    if (!relation) return undefined
    return Array.isArray(relation) ? relation[0] : relation
  }

  useEffect(() => {
    if (profile?.id) {
      fetchAssignments(profile.id)
    }
  }, [profile?.id])

  useEffect(() => {
    if (!selectedClassId && assignments.length > 0) {
      setSelectedClassId(assignments[0].id_classe)
    }

    if (!selectedMateriaId && assignments.length > 0) {
      setSelectedMateriaId(assignments[0].id_materia)
    }

    if (selectedClassId) {
      const sameClassSubjects = assignments
        .filter((item) => item.id_classe === selectedClassId)
        .map((item) => normalizeRelation(item.materie))
        .filter((value): value is { id: string; nome: string } => Boolean(value))

      if (sameClassSubjects.length > 0 && !sameClassSubjects.some((item) => item.id === selectedMateriaId)) {
        setSelectedMateriaId(sameClassSubjects[0].id)
      }
    }
  }, [assignments, selectedClassId, selectedMateriaId])

  useEffect(() => {
    if (profile?.id && selectedClassId && selectedMateriaId) {
      fetchStudentsAndVotes(selectedClassId, selectedMateriaId, profile.id)
    }
  }, [profile?.id, selectedClassId, selectedMateriaId])

  const fetchAssignments = async (docenteId: string) => {
    const { data, error } = await supabase
      .from('docenti_classi_materie')
      .select('id,id_classe,id_materia,classi(id,nome),materie(id,nome)')
      .eq('id_docente', docenteId)

    if (error) {
      console.error('Errore caricamento assegnazioni:', error)
      setError('Impossibile caricare le assegnazioni.')
      return
    }

    const assignmentData = (data ?? []) as Assignment[]
    setAssignments(assignmentData)

    if (assignmentData.length > 0) {
      setSelectedClassId(assignmentData[0].id_classe)
      setSelectedMateriaId(assignmentData[0].id_materia)
    }
  }

  const fetchStudentsAndVotes = async (classeId: string, materiaId: string, docenteId: string) => {
    setLoading(true)
    setError('')

    try {
      const [studentsResult, votesResult] = await Promise.all([
        supabase
          .from('studenti')
          .select('*')
          .eq('id_classe', classeId)
          .order('cognome', { ascending: true }),
        supabase
          .from('voti')
          .select('id,id_studente,valore,tipo,data,commento,studenti(id,nome,cognome,id_classe)')
          .eq('id_docente', docenteId)
          .eq('id_materia', materiaId)
      ])

      if (studentsResult.error) {
        console.error('Errore caricamento studenti:', studentsResult.error)
        setError('Impossibile caricare gli studenti della classe.')
        return
      }

      if (votesResult.error) {
        console.error('Errore caricamento voti:', votesResult.error)
        setError('Impossibile caricare i voti assegnati.')
        return
      }

      const studentData = (studentsResult.data ?? []) as Studente[]
      const voteData = (votesResult.data ?? []) as VoteRecord[]

      setStudents(studentData)
      setVotes(voteData)
    } catch (throwable) {
      const message = throwable instanceof Error ? throwable.message : 'Errore imprevisto.'
      console.error(message)
      setError('Errore imprevisto durante il caricamento dei dati.')
      window.alert('Errore imprevisto durante il caricamento dei dati.')
    } finally {
      setLoading(false)
    }
  }

  const classOptions = useMemo(
    () =>
      assignments
        .map((item) => normalizeRelation(item.classi))
        .filter((value): value is { id: string; nome: string } => Boolean(value))
        .reduce((acc, current) => {
          if (!acc.find((item) => item.id === current.id)) acc.push(current)
          return acc
        }, [] as Array<{ id: string; nome: string }>),
    [assignments]
  )

  const subjectOptions = useMemo(
    () =>
      assignments
        .filter((item) => item.id_classe === selectedClassId)
        .map((item) => normalizeRelation(item.materie))
        .filter((value): value is { id: string; nome: string } => Boolean(value)),
    [assignments, selectedClassId]
  )

  const studentAverages = useMemo(
    () =>
      students.map((student) => {
        const studentVotes = votes.filter((vote) => vote.id_studente === student.id)
        const total = studentVotes.reduce((sum, vote) => sum + Number(vote.valore), 0)
        return {
          student,
          average: studentVotes.length > 0 ? total / studentVotes.length : 0,
          count: studentVotes.length
        }
      }),
    [students, votes]
  )

  const openDialogForStudent = (student: Studente) => {
    setActiveStudent(student)
    setVoteValue('')
    setVoteTipo('scritto')
    setVoteDate(new Date().toISOString().split('T')[0])
    setVoteComment('')
    setError('')
    setSuccessMessage('')
    setDialogOpen(true)
  }

  const handleCreateVote = async () => {
    if (!profile?.id || !activeStudent || !selectedMateriaId) {
      setError('Seleziona classe, materia e studente prima di inserire il voto.')
      return
    }

    const parsedValue = Number(voteValue)
    if (Number.isNaN(parsedValue) || parsedValue < 1 || parsedValue > 10) {
      setError('Inserisci un valore numerico valido da 1 a 10.')
      return
    }

    setSubmitting(true)
    setError('')
    setSuccessMessage('')

    try {
      const payload = {
        id_studente: activeStudent.id,
        id_materia: selectedMateriaId,
        id_docente: profile.id,
        valore: parsedValue,
        tipo: voteTipo,
        data: voteDate,
        commento: voteComment || null
      }

      const { data, error: insertError } = await supabase.from('voti').insert([payload]).select('id').single()

      if (insertError || !data?.id) {
        console.error('Errore salvataggio voto:', insertError)
        setError('Errore durante il salvataggio del voto.')
        window.alert('Errore durante il salvataggio del voto.')
        return
      }

      const newVote: VoteRecord = {
        id: data.id,
        id_studente: activeStudent.id,
        id_materia: selectedMateriaId,
        id_docente: profile.id,
        valore: parsedValue,
        tipo: voteTipo,
        data: voteDate,
        commento: voteComment || undefined,
        studenti: {
          id: activeStudent.id,
          nome: activeStudent.nome,
          cognome: activeStudent.cognome,
          id_classe: activeStudent.id_classe
        }
      }

      setVotes((prev) => [...prev, newVote])
      setSuccessMessage('Voto aggiunto con successo.')
      setDialogOpen(false)
    } catch (throwable) {
      const message = throwable instanceof Error ? throwable.message : 'Errore imprevisto.'
      console.error(message)
      setError('Errore imprevisto durante il salvataggio del voto.')
      window.alert('Errore imprevisto durante il salvataggio del voto.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gestione Voti</h1>
        <p className="text-slate-600">Seleziona classe e materia per visualizzare gli studenti e aggiungere nuovi voti.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Selezione contesto</CardTitle>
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
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Elenco studenti</CardTitle>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="rounded-xl bg-red-100 p-4 text-sm text-red-800">{error}</div>
          ) : null}

          {successMessage ? (
            <div className="rounded-xl bg-green-100 p-4 text-sm text-green-800">{successMessage}</div>
          ) : null}

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Studente</TableHead>
                  <TableHead>Media</TableHead>
                  <TableHead>Voti</TableHead>
                  <TableHead className="text-right">Azioni</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => {
                  const stats = studentAverages.find((item) => item.student.id === student.id)
                  return (
                    <TableRow key={student.id}>
                      <TableCell>{student.nome} {student.cognome}</TableCell>
                      <TableCell>{stats?.count ? stats.average.toFixed(2) : 'Nessun voto'}</TableCell>
                      <TableCell>{stats?.count ?? 0}</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" onClick={() => openDialogForStudent(student)}>
                          Aggiungi Voto
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="p-6">
          <DialogHeader>
            <DialogTitle>Aggiungi Voto</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              Studente: <strong>{activeStudent?.nome} {activeStudent?.cognome}</strong>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <Label htmlFor="dialog-voto">Voto</Label>
                <Input
                  id="dialog-voto"
                  type="number"
                  step="0.1"
                  min="1"
                  max="10"
                  value={voteValue}
                  onChange={(e) => setVoteValue(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="dialog-tipo">Tipo</Label>
                <Select value={voteTipo} onValueChange={(value) => setVoteTipo(value as TipoVoto)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scritto">Scritto</SelectItem>
                    <SelectItem value="orale">Orale</SelectItem>
                    <SelectItem value="pratico">Pratico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <Label htmlFor="dialog-data">Data</Label>
                <Input id="dialog-data" type="date" value={voteDate} onChange={(e) => setVoteDate(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="dialog-commento">Commento</Label>
                <Textarea
                  id="dialog-commento"
                  value={voteComment}
                  onChange={(e) => setVoteComment(e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            {error ? (
              <div className="rounded-xl bg-red-100 p-3 text-sm text-red-800">{error}</div>
            ) : null}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Annulla
              </Button>
              <Button onClick={handleCreateVote} disabled={submitting}>
                {submitting ? 'Salvataggio...' : 'Conferma Voto'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
