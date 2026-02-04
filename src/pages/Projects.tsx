import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card"
import { LogOut, MapPin, Plus, Calendar, Building, Loader2 } from "lucide-react"

interface Project {
    id: string
    name: string
    address: string
    status: string
    start_date: string | null
    end_date: string | null
}

export default function Projects() {
    const [projects, setProjects] = useState<Project[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)

    // New Project Form Type
    const [newName, setNewName] = useState("")
    const [newAddress, setNewAddress] = useState("")

    const navigate = useNavigate()

    const fetchProjects = async () => {
        setLoading(true)
        const { data } = await supabase
            .from("projects")
            .select("*")
            .order('created_at', { ascending: false })

        if (data) setProjects(data)
        setLoading(false)
    }

    useEffect(() => {
        fetchProjects()
    }, [])

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const { error } = await supabase.from("projects").insert({
                name: newName,
                address: newAddress,
                status: "active"
            })

            if (error) throw error

            setNewName("")
            setNewAddress("")
            setShowAddForm(false)
            fetchProjects()
            alert("案件を追加しました")
        } catch (err: any) {
            alert("エラー: " + err.message)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-3xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
                    <h1 className="text-xl font-bold flex items-center gap-2">
                        <Building className="w-6 h-6" />
                        案件管理
                    </h1>
                    <Button variant="outline" size="sm" onClick={() => navigate("/")}>
                        <LogOut className="w-4 h-4 mr-1" />
                        戻る
                    </Button>
                </div>

                {/* Add New Project Card */}
                {showAddForm ? (
                    <Card>
                        <CardHeader>
                            <CardTitle>新規案件登録</CardTitle>
                            <CardDescription>新しい解体現場の情報を登録します</CardDescription>
                        </CardHeader>
                        <form onSubmit={handleCreateProject}>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>案件名 (現場名)</Label>
                                    <Input
                                        placeholder="例: ○○ビル解体工事"
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>住所</Label>
                                    <Input
                                        placeholder="例: 京都市中京区..."
                                        value={newAddress}
                                        onChange={(e) => setNewAddress(e.target.value)}
                                        required
                                    />
                                </div>
                            </CardContent>
                            <CardFooter className="flex gap-2">
                                <Button type="button" variant="ghost" onClick={() => setShowAddForm(false)}>キャンセル</Button>
                                <Button type="submit">登録する</Button>
                            </CardFooter>
                        </form>
                    </Card>
                ) : (
                    <Button className="w-full h-12 dashed border-2 border-gray-300 bg-white text-gray-600 hover:bg-gray-50" variant="ghost" onClick={() => setShowAddForm(true)}>
                        <Plus className="mr-2 h-5 w-5" />
                        新しい案件を追加
                    </Button>
                )}

                {/* Projects List */}
                <div className="space-y-4">
                    <h2 className="font-semibold text-gray-700">登録済み案件一覧</h2>
                    {loading ? (
                        <div className="flex justify-center p-8"><Loader2 className="animate-spin text-gray-400" /></div>
                    ) : projects.length === 0 ? (
                        <div className="text-center p-8 text-gray-400">案件がまだありません</div>
                    ) : (
                        projects.map(project => (
                            <Card key={project.id} className="hover:bg-gray-50 transition-colors">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-lg flex justify-between items-start">
                                        {project.name}
                                        <span className={`text-xs px-2 py-1 rounded-full ${project.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {project.status === 'active' ? '稼働中' : project.status}
                                        </span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-sm text-gray-600 pb-3 space-y-1">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4" />
                                        {project.address}
                                    </div>
                                    {project.start_date && (
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4" />
                                            {project.start_date} 〜 {project.end_date || '未定'}
                                        </div>
                                    )}
                                </CardContent>
                                <CardFooter>
                                    <Button variant="outline" size="sm" className="w-full" onClick={() => {
                                        window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(project.address)}`, '_blank')
                                    }}>
                                        <MapPin className="w-4 h-4 mr-2" />
                                        Google Mapsで見る
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))
                    )}
                </div>

            </div>
        </div>
    )
}
