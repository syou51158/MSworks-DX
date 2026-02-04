import { useNavigate } from "react-router-dom"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, Clock, Receipt, MapPin, LogOut, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"

export default function Dashboard() {
    const navigate = useNavigate()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        navigate("/login")
    }

    const menuItems = [
        {
            title: "日報を書く",
            icon: FileText,
            color: "bg-blue-500",
            path: "/reports/new"
        },
        {
            title: "出勤・退勤",
            icon: Clock,
            color: "bg-green-500",
            path: "/attendance"
        },
        {
            title: "経費精算",
            icon: Receipt,
            color: "bg-orange-500",
            path: "/expenses"
        },
        {
            title: "案件一覧",
            icon: MapPin,
            color: "bg-purple-500",
            path: "/projects"
        },
        {
            title: "管理者画面",
            icon: User,
            color: "bg-gray-800",
            path: "/admin"
        }
    ]

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white border-b p-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
                <h1 className="text-xl font-bold text-gray-800">M'Sworks DX</h1>
                <Button variant="ghost" size="icon" onClick={handleLogout}>
                    <LogOut className="h-5 w-5" />
                </Button>
            </header>

            <main className="flex-1 p-4 grid grid-cols-1 gap-4 content-start">
                {menuItems.map((item, index) => (
                    <Card
                        key={index}
                        className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow active:scale-95 transition-transform"
                        onClick={() => navigate(item.path)}
                    >
                        <CardContent className="p-0 flex items-center h-24">
                            <div className={`${item.color} w-24 h-full flex items-center justify-center text-white`}>
                                <item.icon className="h-10 w-10" />
                            </div>
                            <div className="p-4 flex-1">
                                <h3 className="text-xl font-bold text-gray-800">{item.title}</h3>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </main>
        </div>
    )
}
