import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import type { Classe } from '@/types'
import { Plus, Edit, Trash2 } from 'lucide-react'

export default function Classi() {
  const [classi, setClassi] = useState<Classe[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingClasse, setEditingClasse] = useState<Classe | null>(null)
  const [formData, setFormData] = useState({ nome: '', anno_scolastico: '' })

  useEffect(() => {
    fetchClassi()
  }, [])

  const fetchClassi = async () => {
    const { data, error } = await supabase
      .from('classi')
      .select('*')
      .order('nome')

    if (error) {
      console.error('Error fetching classi:', error)
    } else {
      setClassi(data || [])
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingClasse) {
      const { error } = await supabase
        .from('classi')
        .update(formData)
        .eq('id', editingClasse.id)

      if (error) console.error('Error updating classe:', error)
    } else {
      const { error } = await supabase
        .from('classi')
        .insert([formData])

      if (error) console.error('Error creating classe:', error)
    }

    setDialogOpen(false)
    setEditingClasse(null)
    setFormData({ nome: '', anno_scolastico: '' })
    fetchClassi()
  }

  const handleEdit = (classe: Classe) => {
    setEditingClasse(classe)
    setFormData({ nome: classe.nome, anno_scolastico: classe.anno_scolastico })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Sei sicuro di voler eliminare questa classe?')) {
      const { error } = await supabase
        .from('classi')
        .delete()
        .eq('id', id)

      if (error) console.error('Error deleting classe:', error)
      else fetchClassi()
    }
  }

  const openCreateDialog = () => {
    setEditingClasse(null)
    setFormData({ nome: '', anno_scolastico: '' })
    setDialogOpen(true)
  }

  if (loading) {
    return <div className="flex justify-center p-8">Caricamento...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gestione Classi</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Aggiungi Classe
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingClasse ? 'Modifica Classe' : 'Nuova Classe'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="nome">Nome Classe</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="anno_scolastico">Anno Scolastico</Label>
                <Input
                  id="anno_scolastico"
                  value={formData.anno_scolastico}
                  onChange={(e) => setFormData({ ...formData, anno_scolastico: e.target.value })}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Annulla
                </Button>
                <Button type="submit">
                  {editingClasse ? 'Salva' : 'Crea'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Elenco Classi</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Anno Scolastico</TableHead>
                <TableHead>Azioni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classi.map((classe) => (
                <TableRow key={classe.id}>
                  <TableCell>{classe.nome}</TableCell>
                  <TableCell>{classe.anno_scolastico}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(classe)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(classe.id)}>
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
    </div>
  )
}