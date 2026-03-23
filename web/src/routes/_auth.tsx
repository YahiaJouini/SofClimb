import { createFileRoute, Outlet  } from "@tanstack/react-router"
import AuthImagePattern from "../components/auth/AuthImagePattern"

export const Route = createFileRoute("/_auth")({
   component: Layout,
})

function Layout() {
   return (
      <div className="grid h-screen md:grid-cols-2">
         <div className="flex-center bg-lightBg h-full w-full">
            <div className="my-5 w-[90%] md:max-w-3/4 xl:max-w-md">
               <Outlet />
            </div>
         </div>
         <AuthImagePattern
            title="Join the community"
            subtitle="Create an account to have an evaluation and ideas for your career"
         />
      </div>
   )
}