import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { supabase } from '@/lib/supabase'
import type { Studente, Profilo, Classe } from '@/types'
import { Plus, Edit, Trash2 } from 'lucide-react'

export default function Anagrafiche() {
  const [studenti, setStudenti] = useState<Studente[]>([])
  const [docenti, setDocenti] = useState<Profilo[]>([])
  const [classi, setClassi] = useState<Classe[]>([])
  const [genitori, setGenitori] = useState<Profilo[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('studenti')
  const [editingStudente, setEditingStudente] = useState<Studente | null>(null)
  const [editingDocente, setEditingDocente] = useState<Profilo | null>(null)
  const [studenteForm, setStudenteForm] = useState({
    nome: '',
    cognome: '',
    id_classe: '',
    id_genitore: ''
  })
  const [docenteForm, setDocenteForm] = useState({
    nome: '',
    cognome: '',
    email: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const [studentiRes, docentiRes, classiRes, genitoriRes] = await Promise.all([
      supabase.from('studenti').select('*, classi(nome), profiles!id_genitore(nome, cognome)'),
      supabase.from('profiles').select('*').eq('ruolo', 'docente'),
      supabase.from('classi').select('*'),
      supabase.from('profiles').select('*').eq('ruolo', 'genitore')
    ])

    setStudenti(studentiRes.data || [])
    setDocenti(docentiRes.data || [])
    setClassi(classiRes.data || [])
    setGenitori(genitoriRes.data || [])
    setLoading(false)
  }

  const handleStudenteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingStudente) {
      const { error } = await supabase
        .from('studenti')
        .update(studenteForm)
        .eq('id', editingStudente.id)
      if (error) console.error('Error updating studente:', error)
    } else {
      const { error } = await supabase
        .from('studenti')
        .insert([studenteForm])
      if (error) console.error('Error creating studente:', error)
    }
    resetStudenteForm()
    fetchData()
  }

  const handleDocenteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Note: In a real app, you'd create the auth user first
    // For now, we'll assume the profile is created via auth trigger
    const { error } = await supabase
      .from('profiles')
      .insert([{
        ...docenteForm,
        ruolo: 'docente'
      }])
    if (error) console.error('Error creating docente:', error)
    else {
      resetDocenteForm()
      fetchData()
    }
  }

  const resetStudenteForm = () => {
    setDialogOpen(false)
    setEditingStudente(null)
    setStudenteForm({ nome: '', cognome: '', id_classe: '', id_genitore: '' })
  }

  const resetDocenteForm = () => {
    setDialogOpen(false)
    setEditingDocente(null)
    setDocenteForm({ nome: '', cognome: '', email: '' })
  }

  const handleEditStudente = (studente: Studente) => {
    setEditingStudente(studente)
    setStudenteForm({
      nome: studente.nome,
      cognome: studente.cognome,
      id_classe: studente.id_classe,
      id_genitore: studente.id_genitore || ''
    })
    setDialogOpen(true)
  }

  const handleDeleteStudente = async (id: string) => {
    if (confirm('Sei sicuro di voler eliminare questo studente?')) {
      const { error } = await supabase
        .from('studenti')
        .delete()
        .eq('id', id)
      if (error) console.error('Error deleting studente:', error)
      else fetchData()
    }
  }

  const handleDeleteDocente = async (id: string) => {
    if (confirm('Sei sicuro di voler eliminare questo docente?')) {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id)
      if (error) console.error('Error deleting docente:', error)
      else fetchData()
    }
  }

  if (loading) {
    return <div className="flex justify-center p-8">Caricamento...</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Gestione Anagrafiche</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="studenti">Studenti</TabsTrigger>
          <TabsTrigger value="docenti">Docenti</TabsTrigger>
        </TabsList>

        <TabsContent value="studenti" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Studenti</h2>
            <Dialog open={dialogOpen && activeTab === 'studenti'} onOpenChange={(open) => {
              if (!open) resetStudenteForm()
              else setDialogOpen(open)
            }}>
              <DialogTrigger asChild>
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Aggiungi Studente
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingStudente ? 'Modifica Studente' : 'Nuovo Studente'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleStudenteSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="nome">Nome</Label>
                    <Input
                      id="nome"
                      value={studenteForm.nome}
                      onChange={(e) => setStudenteForm({ ...studenteForm, nome: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="cognome">Cognome</Label>
                    <Input
                      id="cognome"
                      value={studenteForm.cognome}
                      onChange={(e) => setStudenteForm({ ...studenteForm, cognome: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="id_classe">Classe</Label>
                    <Select value={studenteForm.id_classe} onValueChange={(value) => setStudenteForm({ ...studenteForm, id_classe: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona classe" />
                      </SelectTrigger>
                      <SelectContent>
                        {classi.map((classe) => (
                          <SelectItem key={classe.id} value={classe.id}>
                            {classe.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="id_genitore">Genitore</Label>
                    <Select value={studenteForm.id_genitore} onValueChange={(value) => setStudenteForm({ ...studenteForm, id_genitore: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona genitore" />
                      </SelectTrigger>
                      <SelectContent>
                        {genitori.map((genitore) => (
                          <SelectItem key={genitore.id} value={genitore.id}>
                            {genitore.nome} {genitore.cognome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={resetStudenteForm}>
                      Annulla
                    </Button>
                    <Button type="submit">
                      {editingStudente ? 'Salva' : 'Crea'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Cognome</TableHead>
                    <TableHead>Classe</TableHead>
                    <TableHead>Genitore</TableHead>
                    <TableHead>Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studenti.map((studente) => (
                    <TableRow key={studente.id}>
                      <TableCell>{studente.nome}</TableCell>
                      <TableCell>{studente.cognome}</TableCell>
                      <TableCell>{(studente as any).classi?.nome}</TableCell>
                      <TableCell>{(studente as any).profiles?.nome} {(studente as any).profiles?.cognome}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" onClick={() => handleEditStudente(studente)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeleteStudente(studente.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="docenti" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Docenti</h2>
            <Dialog open={dialogOpen && activeTab === 'docenti'} onOpenChange={(open) => {
              if (!open) resetDocenteForm()
              else setDialogOpen(open)
            }}>
              <DialogTrigger asChild>
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Aggiungi Docente
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nuovo Docente</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleDocenteSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="nome">Nome</Label>
                    <Input
                      id="nome"
                      value={docenteForm.nome}
                      onChange={(e) => setDocenteForm({ ...docenteForm, nome: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="cognome">Cognome</Label>
                    <Input
                      id="cognome"
                      value={docenteForm.cognome}
                      onChange={(e) => setDocenteForm({ ...docenteForm, cognome: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={docenteForm.email}
                      onChange={(e) => setDocenteForm({ ...docenteForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={resetDocenteForm}>
                      Annulla
                    </Button>
                    <Button type="submit">Crea</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Cognome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {docenti.map((docente) => (
                    <TableRow key={docente.id}>
                      <TableCell>{docente.nome}</TableCell>
                      <TableCell>{docente.cognome}</TableCell>
                      <TableCell>{docente.email}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={() => handleDeleteDocente(docente.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}