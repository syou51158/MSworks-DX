import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { FileText, Clock, Receipt, User, Calendar } from "lucide-react"
import { format } from "date-fns"
import { ja } from "date-fns/locale"

interface DailyReport {
    id: string
    content: string
    date: string
    workers_count: number
    profiles: {
        full_name: string
    }
    projects: {
        name: string
    }
    report_photos: {
        storage_path: string
    }[]
}

export default function AdminDashboard() {
    const [reports, setReports] = useState<DailyReport[]>([])

    useEffect(() => {
        const fetchReports = async () => {
            const { data, error } = await supabase
                .from('daily_reports')
                .select(`
          *,
          profiles(full_name),
          projects(name),
          report_photos(storage_path)
        `)
                .order('date', { ascending: false })

            if (data) setReports(data)
            if (error) console.error(error)
        }
        fetchReports()
    }, [])

    const getImageUrl = (path: string) => {
        return supabase.storage.from('images').getPublicUrl(path).data.publicUrl
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-6xl mx-auto space-y-6">
                <header className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">管理者ダッシュボード</h1>
                        <p className="text-gray-500">現場の状況をリアルタイムで確認します</p>
                    </div>
                    <div className="flex bg-blue-50 px-4 py-2 rounded-lg text-blue-700 font-medium">
                        <User className="mr-2" />
                        管理者モード
                    </div>
                </header>

                <Tabs defaultValue="reports" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 h-14">
                        <TabsTrigger value="reports" className="text-lg">
                            <FileText className="mr-2 h-5 w-5" /> 日報一覧
                        </TabsTrigger>
                        <TabsTrigger value="attendance" className="text-lg">
                            <Clock className="mr-2 h-5 w-5" /> 出退勤 (集計)
                        </TabsTrigger>
                        <TabsTrigger value="expenses" className="text-lg">
                            <Receipt className="mr-2 h-5 w-5" /> 経費申請
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="reports" className="mt-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {reports.map((report) => (
                                <Card key={report.id} className="hover:shadow-md transition-shadow">
                                    <CardHeader className="bg-gray-50/50 pb-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <CardTitle className="text-lg font-bold">{report.projects?.name || '不明な現場'}</CardTitle>
                                                <CardDescription className="flex items-center mt-1">
                                                    <Calendar className="w-3 h-3 mr-1" />
                                                    {format(new Date(report.date), 'yyyy年MM月dd日 (eee)', { locale: ja })}
                                                </CardDescription>
                                            </div>
                                            <div className="bg-white px-2 py-1 rounded border text-xs font-medium text-gray-500">
                                                {report.profiles?.full_name}
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-4 space-y-4">
                                        <div className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 p-3 rounded-md">
                                            {report.content || '（作業内容の記載なし）'}
                                        </div>

                                        <div className="flex items-center text-sm text-gray-600 gap-4">
                                            <span>人工: <span className="font-bold text-gray-900">{report.workers_count}</span>名</span>
                                        </div>

                                        {report.report_photos && report.report_photos.length > 0 && (
                                            <div className="grid grid-cols-2 gap-2 mt-2">
                                                {report.report_photos.map((photo, idx) => (
                                                    <div key={idx} className="aspect-video rounded-md overflow-hidden bg-gray-100 border">
                                                        <img
                                                            src={getImageUrl(photo.storage_path)}
                                                            alt="現場写真"
                                                            className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                                                            onClick={() => window.open(getImageUrl(photo.storage_path), '_blank')}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}

                            {reports.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-400">
                                    日報データがありません
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="attendance">
                        <Card>
                            <CardContent className="pt-6 text-center text-gray-500 py-20">
                                出退勤の集計機能は開発中です...
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="expenses">
                        <Card>
                            <CardContent className="pt-6 text-center text-gray-500 py-20">
                                経費申請の確認機能は開発中です...
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

            </div>
        </div>
    )
}
