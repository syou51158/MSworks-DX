import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

export type UserRole = 'admin' | 'field' | null

export function useUserRole() {
    const [role, setRole] = useState<UserRole>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchRole = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (user) {
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', user.id)
                        .single()

                    if (profile) {
                        setRole(profile.role as UserRole)
                    }
                }
            } catch (error) {
                console.error("Failed to fetch role", error)
            } finally {
                setLoading(false)
            }
        }

        fetchRole()
    }, [])

    return { role, loading }
}
