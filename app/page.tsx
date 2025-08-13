import { ApiDocs } from "@/components/api-docs"
import apiDocsData from "@/data/api-docs.json"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <ApiDocs data={apiDocsData} />
    </main>
  )
}
