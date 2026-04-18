import apiClient from "@/lib/axios"
import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useState } from "react"

export const Route = createFileRoute("/")({
  component: Index,
})

function Index() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    apiClient
      .get("/upload/categories")
      .then((res) => {
        setData(res.data)
      })
      .catch((err) => {
        console.error(err)
      })
  }, [])

  return (
    <div className="p-2">
      <h1 className="text-2xl font-bold">Home</h1>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  )
}
