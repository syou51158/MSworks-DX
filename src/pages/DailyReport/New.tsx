import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { ImageUpload } from "@/components/ImageUpload"
import { Loader2 } from "lucide-react"

interface Project {
    id: string
    name: string
}

export default function NewReport() {
    const [projects, setProjects] = useState<Project[]>([])
    const [selectedProject, setSelectedProject] = useState("")
    const [content, setContent] = useState("")
    const [workersCount, setWorkersCount] = useState("1")
    const [photo, setPhoto] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        const fetchProjects = async () => {
            const { data } = await supabase.from("projects").select("id, name")
            if (data) setProjects(data)
        }
        fetchProjects()

        // Auto-create dummy project if none exists (for demo)
        const initDemo = async () => {
            const { count } = await supabase.from("projects").select("*", { count: 'exact', head: true })
            if (count === 0) {
                await supabase.from("projects").insert([
                    { name: "京都市役所 解体工事", address: "京都市中京区寺町通御池上る上本能寺前町488", status: "active" },
                    { name: "山田様邸 解体工事", address: "京都市北区平野桜木町", status: "active" }
                ])
                fetchProjects()
            }
        }
        initDemo()

    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedProject) return alert("現場を選択してください")

        setLoading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error("ユーザー認証エラー")

            // 1. Create Report
            const { data: report, error: reportError } = await supabase
                .from("daily_reports")
                .insert({
                    project_id: selectedProject,
                    reporter_id: user.id,
                    content,
                    workers_count: parseInt(workersCount),
                    date: new Date().toISOString().split('T')[0]
                })
                .select()
                .single()

            if (reportError) throw reportError

            // 2. Upload Photo (if exists)
            if (photo && report) {
                const fileExt = photo.name.split('.').pop()
                const fileName = `${report.id}/${Date.now()}.${fileExt}`

                const { error: uploadError } = await supabase.storage
                    .from("images")
                    .upload(fileName, photo)

                if (uploadError) throw uploadError

                await supabase.from("report_photos").insert({
                    report_id: report.id,
                    storage_path: fileName,
                    category: "during"
                })
            }

            alert("日報を送信しました！今日もご安全に。")
            navigate("/")

        } catch (err: any) {
            console.error(err)
            alert("送信に失敗しました: " + err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <Card className="max-w-md mx-auto">
                <CardHeader>
                    <CardTitle>日報作成</CardTitle>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-6">

                        {/* Project Selection */}
                        <div className="space-y-2">
                            <Label>現場を選択</Label>
                            <select
                                className="w-full h-12 rounded-md border border-input bg-background px-3 text-base"
                                value={selectedProject}
                                onChange={(e) => setSelectedProject(e.target.value)}
                                required
                            >
                                <option value="">-- 現場を選択してください --</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Workers Count */}
                        <div className="space-y-2">
                            <Label>本日の人数 (人工)</Label>
                            <div className="flex items-center gap-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="lg"
                                    onClick={() => setWorkersCount(Math.max(1, parseInt(workersCount) - 1).toString())}
                                >-</Button>
                                <Input
                                    type="number"
                                    className="text-center text-lg h-12"
                                    value={workersCount}
                                    onChange={(e) => setWorkersCount(e.target.value)}
                                    readOnly
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="lg"
                                    onClick={() => setWorkersCount((parseInt(workersCount) + 1).toString())}
                                >+</Button>
                            </div>
                        </div>

                        {/* Photo Upload */}
                        <ImageUpload onImageSelected={setPhoto} />

                        {/* Content Text */}
                        <div className="space-y-2">
                            <Label>作業内容 / 備考</Label>
                            <textarea
                                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                placeholder="例: 内装解体、廃材搬出済み"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                            />
                        </div>

                    </CardContent>
                    <CardFooter className="flex gap-2">
                        <Button variant="outline" type="button" className="flex-1 h-12" onClick={() => navigate("/")}>
                            キャンセル
                        </Button>
                        <Button type="submit" className="flex-1 h-12 text-lg" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            日報を送信
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
