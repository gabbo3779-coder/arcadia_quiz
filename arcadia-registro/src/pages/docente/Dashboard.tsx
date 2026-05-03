import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import type { Comunicazione, Lezione } from '@/types'
import { BookOpen, CalendarDays, MessageSquare, Users } from 'lucide-react'

interface DocenteLesson extends Lezione {
  classi?: { nome: string }
  materie?: { nome: string }
}

export default function DocenteDashboard() {
  const { profile } = useAuth()
  const [lessonsToday, setLessonsToday] = useState<DocenteLesson[]>([])
  const [comms, setComms] = useState<Comunicazione[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (profile?.id) {
      fetchDashboard(profile.id)
    }
  }, [profile])

  const fetchDashboard = async (docenteId: string) => {
    const today = new Date().toISOString().split('T')[0]

    const [lessonsRes, commsRes] = await Promise.all([
      supabase
        .from('lezioni')
        .select('*, classi(id,nome), materie(id,nome)')
        .eq('id_docente', docenteId)
        .eq('data', today)
        .order('data', { ascending: true }),
      supabase
        .from('comunicazioni')
        .select('*')
        .in('target', ['tutti', 'docenti'])
        .order('data_invio', { ascending: false })
        .limit(5)
    ])

    setLessonsToday(lessonsRes.data || [])
    setComms(commsRes.data || [])
    setLoading(false)
  }

  if (loading) {
    return <div className="flex justify-center p-8">Caricamento...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard Docente</h1>
        <p className="text-slate-600">Riepilogo delle lezioni di oggi e delle ultime comunicazioni.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Lezioni oggi</CardTitle>
            <CalendarDays className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{lessonsToday.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Comunicazioni</CardTitle>
            <MessageSquare className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{comms.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Classi attive</CardTitle>
            <Users className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{new Set(lessonsToday.map((lesson) => lesson.id_classe)).size}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Materie oggi</CardTitle>
            <BookOpen className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{new Set(lessonsToday.map((lesson) => lesson.id_materia)).size}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Lezioni di oggi</CardTitle>
          </CardHeader>
          <CardContent>
            {lessonsToday.length === 0 ? (
              <p className="text-slate-600">Nessuna lezione pianificata per oggi.</p>
            ) : (
              <div className="space-y-4">
                {lessonsToday.map((lesson) => (
                  <div key={lesson.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="text-sm text-slate-500">{lesson.data}</div>
                    <div className="text-lg font-semibold">{lesson.classi?.nome || 'Classe'} - {lesson.materie?.nome || 'Materia'}</div>
                    <div className="text-slate-600">{lesson.argomento || 'Argomento non impostato'}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ultime comunicazioni</CardTitle>
          </CardHeader>
          <CardContent>
            {comms.length === 0 ? (
              <p className="text-slate-600">Nessuna comunicazione recente.</p>
            ) : (
              <div className="space-y-4">
                {comms.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="text-sm font-semibold">{item.titolo}</div>
                    <div className="text-slate-600">{item.contenuto}</div>
                    <div className="mt-2 text-xs text-slate-500">{new Date(item.data_invio).toLocaleString()}</div>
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
