import { StrictMode } from "react"
import ReactDOM from "react-dom/client"
import { RouterProvider, createRouter } from "@tanstack/react-router"

import { routeTree } from "./routeTree.gen"
import { useAuthStore } from "./store/auth"
import "./index.css"

const router = createRouter({
  routeTree,
  defaultPendingMs: 0,
})

let lastToken = useAuthStore.getState().accessToken

useAuthStore.subscribe((state) => {
  if (state.accessToken !== lastToken) {
    lastToken = state.accessToken
    router.invalidate()
  }
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

const rootElement = document.getElementById("root")!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}
