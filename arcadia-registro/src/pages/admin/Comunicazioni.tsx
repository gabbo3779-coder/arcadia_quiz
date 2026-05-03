import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { supabase } from '@/lib/supabase'
import type { Comunicazione } from '@/types'
import { Plus, Send } from 'lucide-react'

export default function Comunicazioni() {
  const [comunicazioni, setComunicazioni] = useState<Comunicazione[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    titolo: '',
    contenuto: '',
    target: 'tutti' as const
  })

  useEffect(() => {
    fetchComunicazioni()
  }, [])

  const fetchComunicazioni = async () => {
    const { data, error } = await supabase
      .from('comunicazioni')
      .select('*')
      .order('data_invio', { ascending: false })

    if (error) {
      console.error('Error fetching comunicazioni:', error)
    } else {
      setComunicazioni(data || [])
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await supabase
      .from('comunicazioni')
      .insert([formData])

    if (error) {
      console.error('Error creating comunicazione:', error)
    } else {
      setDialogOpen(false)
      setFormData({ titolo: '', contenuto: '', target: 'tutti' })
      fetchComunicazioni()
    }
  }

  const openCreateDialog = () => {
    setFormData({ titolo: '', contenuto: '', target: 'tutti' })
    setDialogOpen(true)
  }

  if (loading) {
    return <div className="flex justify-center p-8">Caricamento...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Comunicazioni</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Nuova Comunicazione
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Invia Comunicazione</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="titolo">Titolo</Label>
                <Input
                  id="titolo"
                  value={formData.titolo}
                  onChange={(e) => setFormData({ ...formData, titolo: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="contenuto">Contenuto</Label>
                <Textarea
                  id="contenuto"
                  value={formData.contenuto}
                  onChange={(e) => setFormData({ ...formData, contenuto: e.target.value })}
                  rows={6}
                  required
                />
              </div>
              <div>
                <Label htmlFor="target">Destinatari</Label>
                <Select value={formData.target} onValueChange={(value: any) => setFormData({ ...formData, target: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tutti">Tutti</SelectItem>
                    <SelectItem value="docenti">Docenti</SelectItem>
                    <SelectItem value="genitori">Genitori</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Annulla
                </Button>
                <Button type="submit">
                  <Send className="mr-2 h-4 w-4" />
                  Invia
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Comunicazioni Inviate</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titolo</TableHead>
                <TableHead>Contenuto</TableHead>
                <TableHead>Destinatari</TableHead>
                <TableHead>Data Invio</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comunicazioni.map((comunicazione) => (
                <TableRow key={comunicazione.id}>
                  <TableCell className="font-medium">{comunicazione.titolo}</TableCell>
                  <TableCell className="max-w-xs truncate">{comunicazione.contenuto}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded text-xs ${
                      comunicazione.target === 'tutti' ? 'bg-blue-100 text-blue-800' :
                      comunicazione.target === 'docenti' ? 'bg-green-100 text-green-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {comunicazione.target}
                    </span>
                  </TableCell>
                  <TableCell>{new Date(comunicazione.data_invio).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}