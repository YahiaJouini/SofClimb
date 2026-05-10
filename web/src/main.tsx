import { StrictMode } from "react"
import ReactDOM from "react-dom/client"
import { RouterProvider, createRouter } from "@tanstack/react-router"
import NProgress from "nprogress"
import "nprogress/nprogress.css"

import { routeTree } from "./routeTree.gen"
import "./index.css"

NProgress.configure({ showSpinner: false, minimum: 0.2, speed: 400 })

const router = createRouter({
  routeTree,
  defaultPendingMs: 0,
})

router.subscribe("onBeforeLoad", ({ pathChanged }) => {
  if (pathChanged) NProgress.start()
})
router.subscribe("onResolved", () => NProgress.done())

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
