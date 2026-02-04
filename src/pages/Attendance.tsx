import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { Clock, LogOut } from "lucide-react"

export default function Attendance() {
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleAttendance = async (type: 'clock_in' | 'clock_out') => {
        setLoading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error("ユーザー認証エラー")

            const { error } = await supabase.from("attendance").insert({
                user_id: user.id,
                type: type,
                timestamp: new Date().toISOString()
            })

            if (error) throw error

            const message = type === 'clock_in' ? "おはようございます！出勤しました。" : "お疲れ様でした！退勤しました。"
            alert(message)
            navigate("/")

        } catch (err: any) {
            console.error(err)
            alert("エラーが発生しました: " + err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-center flex items-center justify-center gap-2">
                        <Clock className="w-6 h-6" />
                        出退勤記録
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid gap-4">
                        <Button
                            className="h-32 text-2xl bg-blue-600 hover:bg-blue-700 font-bold"
                            onClick={() => handleAttendance('clock_in')}
                            disabled={loading}
                        >
                            出 勤
                        </Button>
                        <Button
                            className="h-32 text-2xl bg-gray-600 hover:bg-gray-700 font-bold"
                            onClick={() => handleAttendance('clock_out')}
                            disabled={loading}
                        >
                            退 勤
                        </Button>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button variant="outline" className="w-full h-12" onClick={() => navigate("/")}>
                        <LogOut className="mr-2 h-4 w-4" />
                        戻る
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
