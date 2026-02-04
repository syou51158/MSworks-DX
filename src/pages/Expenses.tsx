import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { ImageUpload } from "@/components/ImageUpload"
import { Receipt, Loader2, LogOut } from "lucide-react"

export default function Expenses() {
    const [amount, setAmount] = useState("")
    const [itemName, setItemName] = useState("")
    const [photo, setPhoto] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!amount || !itemName) return alert("金額と内容を入力してください")

        setLoading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error("ユーザー認証エラー")

            // 1. Create Expense Record
            const { data: expense, error: expenseError } = await supabase
                .from("expenses")
                .insert({
                    user_id: user.id,
                    amount: parseInt(amount),
                    item_name: itemName,
                    date: new Date().toISOString().split('T')[0]
                })
                .select()
                .single()

            if (expenseError) throw expenseError

            // 2. Upload Receipt (if exists)
            if (photo && expense) {
                const fileExt = photo.name.split('.').pop()
                const fileName = `receipts/${expense.id}/${Date.now()}.${fileExt}`

                const { error: uploadError } = await supabase.storage
                    .from("images")
                    .upload(fileName, photo)

                if (uploadError) throw uploadError

                // Update record with image path
                await supabase
                    .from("expenses")
                    .update({ receipt_image_path: fileName })
                    .eq("id", expense.id)
            }

            alert("経費申請が完了しました！")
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
                    <CardTitle className="flex items-center gap-2">
                        <Receipt className="w-6 h-6" />
                        経費精算
                    </CardTitle>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-6">

                        <div className="space-y-2">
                            <Label htmlFor="date">日付</Label>
                            <div className="p-2 bg-gray-100 rounded-md text-gray-700 font-medium">
                                {new Date().toLocaleDateString('ja-JP')}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="amount">金額 (円)</Label>
                            <Input
                                id="amount"
                                type="number"
                                placeholder="例: 1000"
                                className="text-lg h-12"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="itemName">内容 (使ったもの)</Label>
                            <Input
                                id="itemName"
                                type="text"
                                placeholder="例: ゴミ袋、駐車場代"
                                className="text-lg h-12"
                                value={itemName}
                                onChange={(e) => setItemName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>レシート写真</Label>
                            <ImageUpload onImageSelected={setPhoto} />
                        </div>

                    </CardContent>
                    <CardFooter className="flex gap-2">
                        <Button variant="outline" type="button" className="flex-1 h-12" onClick={() => navigate("/")}>
                            <LogOut className="mr-2 h-4 w-4" />
                            戻る
                        </Button>
                        <Button type="submit" className="flex-1 h-12 text-lg" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            申請する
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
