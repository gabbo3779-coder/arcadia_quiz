import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { supabase } from '@/lib/supabase'
import type { Retta, Studente } from '@/types'
import { Plus, Edit } from 'lucide-react'

type RettaForm = {
  id_studente: string
  importo: string
  scadenza: string
  stato_pagamento: 'pagato' | 'in attesa' | 'scaduto'
}

export default function Rette() {
  const [rette, setRette] = useState<Retta[]>([])
  const [studenti, setStudenti] = useState<Studente[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingRetta, setEditingRetta] = useState<Retta | null>(null)
  const [formData, setFormData] = useState<RettaForm>({
    id_studente: '',
    importo: '',
    scadenza: '',
    stato_pagamento: 'in attesa'
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const [retteRes, studentiRes] = await Promise.all([
      supabase.from('rette').select('*, studenti(nome, cognome)'),
      supabase.from('studenti').select('*')
    ])

    setRette(retteRes.data || [])
    setStudenti(studentiRes.data || [])
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const data = {
      ...formData,
      importo: parseFloat(formData.importo)
    }

    if (editingRetta) {
      const { error } = await supabase
        .from('rette')
        .update(data)
        .eq('id', editingRetta.id)
      if (error) console.error('Error updating retta:', error)
    } else {
      const { error } = await supabase
        .from('rette')
        .insert([data])
      if (error) console.error('Error creating retta:', error)
    }

    setDialogOpen(false)
    setEditingRetta(null)
    setFormData({ id_studente: '', importo: '', scadenza: '', stato_pagamento: 'in attesa' })
    fetchData()
  }

  const handleEdit = (retta: Retta) => {
    setEditingRetta(retta)
    setFormData({
      id_studente: retta.id_studente,
      importo: retta.importo.toString(),
      scadenza: retta.scadenza,
      stato_pagamento: retta.stato_pagamento
    })
    setDialogOpen(true)
  }

  const openCreateDialog = () => {
    setEditingRetta(null)
    setFormData({ id_studente: '', importo: '', scadenza: '', stato_pagamento: 'in attesa' })
    setDialogOpen(true)
  }

  if (loading) {
    return <div className="flex justify-center p-8">Caricamento...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gestione Rette</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Aggiungi Retta
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingRetta ? 'Modifica Retta' : 'Nuova Retta'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="id_studente">Studente</Label>
                <Select value={formData.id_studente} onValueChange={(value) => setFormData({ ...formData, id_studente: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleziona studente" />
                  </SelectTrigger>
                  <SelectContent>
                    {studenti.map((studente) => (
                      <SelectItem key={studente.id} value={studente.id}>
                        {studente.nome} {studente.cognome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="importo">Importo (€)</Label>
                <Input
                  id="importo"
                  type="number"
                  step="0.01"
                  value={formData.importo}
                  onChange={(e) => setFormData({ ...formData, importo: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="scadenza">Scadenza</Label>
                <Input
                  id="scadenza"
                  type="date"
                  value={formData.scadenza}
                  onChange={(e) => setFormData({ ...formData, scadenza: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="stato_pagamento">Stato Pagamento</Label>
                <Select value={formData.stato_pagamento} onValueChange={(value: any) => setFormData({ ...formData, stato_pagamento: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in attesa">In Attesa</SelectItem>
                    <SelectItem value="pagato">Pagato</SelectItem>
                    <SelectItem value="scaduto">Scaduto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Annulla
                </Button>
                <Button type="submit">
                  {editingRetta ? 'Salva' : 'Crea'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Elenco Rette</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Studente</TableHead>
                <TableHead>Importo</TableHead>
                <TableHead>Scadenza</TableHead>
                <TableHead>Stato</TableHead>
                <TableHead>Azioni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rette.map((retta) => (
                <TableRow key={retta.id}>
                  <TableCell>{(retta as any).studenti?.nome} {(retta as any).studenti?.cognome}</TableCell>
                  <TableCell>€{retta.importo.toFixed(2)}</TableCell>
                  <TableCell>{new Date(retta.scadenza).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded text-xs ${
                      retta.stato_pagamento === 'pagato' ? 'bg-green-100 text-green-800' :
                      retta.stato_pagamento === 'scaduto' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {retta.stato_pagamento}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(retta)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}