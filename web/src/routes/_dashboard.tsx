import { Sidebar } from "@/components/global/Sidebar"
import { Outlet } from "@tanstack/react-router"

import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_dashboard")({
    component: Layout,
})

function Layout() {
    return (
        <div className="relative flex min-h-screen w-full">
            <Sidebar />
            <main className="bg-background container mx-auto flex-1 overflow-auto p-12">
                <Outlet />
            </main>
        </div>
    )
}