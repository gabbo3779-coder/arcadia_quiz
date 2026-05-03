import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import type { Materia } from '@/types'
import { Plus, Edit, Trash2 } from 'lucide-react'

export default function Materie() {
  const [materie, setMaterie] = useState<Materia[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingMateria, setEditingMateria] = useState<Materia | null>(null)
  const [formData, setFormData] = useState({ nome: '' })

  useEffect(() => {
    fetchMaterie()
  }, [])

  const fetchMaterie = async () => {
    const { data, error } = await supabase
      .from('materie')
      .select('*')
      .order('nome')

    if (error) {
      console.error('Error fetching materie:', error)
    } else {
      setMaterie(data || [])
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingMateria) {
      const { error } = await supabase
        .from('materie')
        .update(formData)
        .eq('id', editingMateria.id)

      if (error) console.error('Error updating materia:', error)
    } else {
      const { error } = await supabase
        .from('materie')
        .insert([formData])

      if (error) console.error('Error creating materia:', error)
    }

    setDialogOpen(false)
    setEditingMateria(null)
    setFormData({ nome: '' })
    fetchMaterie()
  }

  const handleEdit = (materia: Materia) => {
    setEditingMateria(materia)
    setFormData({ nome: materia.nome })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Sei sicuro di voler eliminare questa materia?')) {
      const { error } = await supabase
        .from('materie')
        .delete()
        .eq('id', id)

      if (error) console.error('Error deleting materia:', error)
      else fetchMaterie()
    }
  }

  const openCreateDialog = () => {
    setEditingMateria(null)
    setFormData({ nome: '' })
    setDialogOpen(true)
  }

  if (loading) {
    return <div className="flex justify-center p-8">Caricamento...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gestione Materie</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Aggiungi Materia
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingMateria ? 'Modifica Materia' : 'Nuova Materia'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="nome">Nome Materia</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Annulla
                </Button>
                <Button type="submit">
                  {editingMateria ? 'Salva' : 'Crea'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Elenco Materie</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Azioni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {materie.map((materia) => (
                <TableRow key={materia.id}>
                  <TableCell>{materia.nome}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(materia)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(materia.id)}>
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