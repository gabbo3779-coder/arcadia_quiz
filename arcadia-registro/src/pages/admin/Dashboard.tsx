import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase } from '@/lib/supabase'
import { Users, GraduationCap, BookOpen, CreditCard, MessageSquare } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    studenti: 0,
    docenti: 0,
    classi: 0,
    materie: 0,
    rette: 0,
    comunicazioni: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    const [studentiRes, docentiRes, classiRes, materieRes, retteRes, comunicazioniRes] = await Promise.all([
      supabase.from('studenti').select('*', { count: 'exact', head: true }),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('ruolo', 'docente'),
      supabase.from('classi').select('*', { count: 'exact', head: true }),
      supabase.from('materie').select('*', { count: 'exact', head: true }),
      supabase.from('rette').select('*', { count: 'exact', head: true }),
      supabase.from('comunicazioni').select('*', { count: 'exact', head: true })
    ])

    setStats({
      studenti: studentiRes.count || 0,
      docenti: docentiRes.count || 0,
      classi: classiRes.count || 0,
      materie: materieRes.count || 0,
      rette: retteRes.count || 0,
      comunicazioni: comunicazioniRes.count || 0
    })
    setLoading(false)
  }

  if (loading) {
    return <div className="flex justify-center p-8">Caricamento...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard Amministratore</h1>
        <p className="text-gray-600">Panoramica generale del sistema</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Studenti</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.studenti}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Docenti</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.docenti}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Classi</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.classi}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Materie</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.materie}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rette</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.rette}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comunicazioni</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.comunicazioni}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}