"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown, ChevronRight, Copy, Key, Folder } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

interface ApiEndpoint {
  id: string
  method: string
  path: string
  summary: string
  description: string
  parameters?: Array<{
    name: string
    type: string
    required: boolean
    description: string
  }>
  requestBody?: {
    required: boolean
    contentType: string
    schema: Record<string, string>
    example: any
  }
  responses: Record<
    string,
    {
      description: string
      example?: any
    }
  >
}

interface ApiCategory {
  id: string
  name: string
  description: string
  endpoints: ApiEndpoint[]
}

interface ApiDocs {
  title: string
  version: string
  description: string
  baseUrl: string
  categories: ApiCategory[]
  authentication: {
    type: string
    description: string
    example: string
  }
}

interface ApiDocsProps {
  data: ApiDocs
}

const methodColors = {
  GET: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  POST: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  PUT: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  DELETE: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  PATCH: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
}

export function ApiDocs({ data }: ApiDocsProps) {
  const [openEndpoints, setOpenEndpoints] = useState<Set<string>>(new Set())
  const [openCategories, setOpenCategories] = useState<Set<string>>(new Set(data.categories.map((cat) => cat.id)))
  const { toast } = useToast()

  const toggleEndpoint = (id: string) => {
    const newOpen = new Set(openEndpoints)
    if (newOpen.has(id)) {
      newOpen.delete(id)
    } else {
      newOpen.add(id)
    }
    setOpenEndpoints(newOpen)
  }

  const toggleCategory = (id: string) => {
    const newOpen = new Set(openCategories)
    if (newOpen.has(id)) {
      newOpen.delete(id)
    } else {
      newOpen.add(id)
    }
    setOpenCategories(newOpen)
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied to clipboard",
      description: "The code has been copied to your clipboard.",
    })
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <h1 className="text-2xl sm:text-4xl font-bold">{data.title}</h1>
          <Badge variant="secondary" className="text-sm w-fit">
            {data.version}
          </Badge>
        </div>
        <p className="text-base sm:text-lg text-muted-foreground">{data.description}</p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm">
          <span className="font-medium">Base URL:</span>
          <code className="bg-muted px-2 py-1 rounded text-sm break-all">{data.baseUrl}</code>
        </div>
      </div>

      {/* Authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Key className="h-4 w-4 sm:h-5 sm:w-5" />
            Authentication
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="font-medium">Type: </span>
              <Badge variant="outline">{data.authentication.type}</Badge>
            </div>
            <p className="text-muted-foreground text-sm sm:text-base">{data.authentication.description}</p>
            <div className="bg-muted p-3 rounded-lg overflow-x-auto">
              <code className="text-xs sm:text-sm whitespace-nowrap">{data.authentication.example}</code>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Categories */}
      <div className="space-y-4 sm:space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold">API Categories</h2>

        {data.categories.map((category) => (
          <Card key={category.id} className="overflow-hidden">
            <Collapsible open={openCategories.has(category.id)} onOpenChange={() => toggleCategory(category.id)}>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors border-b p-4 sm:p-6">
                  <div className="flex items-start sm:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      <Folder className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 flex-shrink-0 mt-0.5 sm:mt-0" />
                      <div className="min-w-0 flex-1">
                        <CardTitle className="text-lg sm:text-xl break-words">{category.name}</CardTitle>
                        <CardDescription className="mt-1 text-sm break-words">{category.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant="outline" className="text-xs whitespace-nowrap">
                        {category.endpoints.length} endpoint{category.endpoints.length !== 1 ? "s" : ""}
                      </Badge>
                      {openCategories.has(category.id) ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <div className="p-4 sm:p-6 space-y-4">
                  {category.endpoints.map((endpoint) => (
                    <Card key={endpoint.id} className="overflow-hidden border-l-4 border-l-blue-500">
                      <Collapsible
                        open={openEndpoints.has(endpoint.id)}
                        onOpenChange={() => toggleEndpoint(endpoint.id)}
                      >
                        <CollapsibleTrigger asChild>
                          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors p-4 sm:p-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 min-w-0 flex-1">
                                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                                  <Badge
                                    className={`${methodColors[endpoint.method as keyof typeof methodColors]} text-xs`}
                                  >
                                    {endpoint.method}
                                  </Badge>
                                  <code className="text-xs sm:text-sm font-mono break-all">{endpoint.path}</code>
                                </div>
                                <span className="font-medium text-sm sm:text-base break-words">{endpoint.summary}</span>
                              </div>
                              <div className="flex-shrink-0 self-start sm:self-center">
                                {openEndpoints.has(endpoint.id) ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                              </div>
                            </div>
                            <CardDescription className="text-sm break-words">{endpoint.description}</CardDescription>
                          </CardHeader>
                        </CollapsibleTrigger>

                        <CollapsibleContent>
                          <CardContent className="pt-0 p-4 sm:p-6">
                            <Tabs defaultValue="overview" className="w-full">
                              <div className="overflow-x-auto">
                                <TabsList className="grid w-full grid-cols-4 min-w-[320px]">
                                  <TabsTrigger value="overview" className="text-xs sm:text-sm">
                                    Overview
                                  </TabsTrigger>
                                  <TabsTrigger value="parameters" className="text-xs sm:text-sm">
                                    Parameters
                                  </TabsTrigger>
                                  <TabsTrigger value="request" className="text-xs sm:text-sm">
                                    Request
                                  </TabsTrigger>
                                  <TabsTrigger value="responses" className="text-xs sm:text-sm">
                                    Responses
                                  </TabsTrigger>
                                </TabsList>
                              </div>

                              <TabsContent value="overview" className="space-y-4 mt-4">
                                <div className="grid grid-cols-1 gap-4">
                                  <div>
                                    <h4 className="font-medium mb-2 text-sm sm:text-base">Endpoint</h4>
                                    <div className="bg-muted p-3 rounded-lg overflow-x-auto">
                                      <code className="text-xs sm:text-sm whitespace-nowrap">
                                        {endpoint.method} {data.baseUrl}
                                        {endpoint.path}
                                      </code>
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="font-medium mb-2 text-sm sm:text-base">Description</h4>
                                    <p className="text-sm text-muted-foreground break-words">{endpoint.description}</p>
                                  </div>
                                </div>
                              </TabsContent>

                              <TabsContent value="parameters" className="space-y-4 mt-4">
                                {endpoint.parameters && endpoint.parameters.length > 0 ? (
                                  <div className="space-y-3">
                                    {endpoint.parameters.map((param, index) => (
                                      <div key={index} className="border rounded-lg p-3">
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                                          <code className="text-sm font-mono break-all">{param.name}</code>
                                          <div className="flex gap-2 flex-wrap">
                                            <Badge
                                              variant={param.required ? "destructive" : "secondary"}
                                              className="text-xs"
                                            >
                                              {param.required ? "required" : "optional"}
                                            </Badge>
                                            <Badge variant="outline" className="text-xs">
                                              {param.type}
                                            </Badge>
                                          </div>
                                        </div>
                                        <p className="text-sm text-muted-foreground break-words">{param.description}</p>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-muted-foreground text-sm">
                                    No parameters required for this endpoint.
                                  </p>
                                )}
                              </TabsContent>

                              <TabsContent value="request" className="space-y-4 mt-4">
                                {endpoint.requestBody ? (
                                  <div className="space-y-4">
                                    <div>
                                      <h4 className="font-medium mb-2 text-sm sm:text-base">Request Body</h4>
                                      <div className="space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <Badge
                                            variant={endpoint.requestBody.required ? "destructive" : "secondary"}
                                            className="text-xs"
                                          >
                                            {endpoint.requestBody.required ? "required" : "optional"}
                                          </Badge>
                                          <Badge variant="outline" className="text-xs">
                                            {endpoint.requestBody.contentType}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>

                                    <div>
                                      <h4 className="font-medium mb-2 text-sm sm:text-base">Schema</h4>
                                      <div className="bg-muted p-3 rounded-lg overflow-x-auto">
                                        <pre className="text-xs sm:text-sm">
                                          {Object.entries(endpoint.requestBody.schema).map(([key, value]) => (
                                            <div key={key}>
                                              <span className="text-blue-600 dark:text-blue-400">"{key}"</span>: {value}
                                            </div>
                                          ))}
                                        </pre>
                                      </div>
                                    </div>

                                    <div>
                                      <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-medium text-sm sm:text-base">Example</h4>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() =>
                                            copyToClipboard(JSON.stringify(endpoint.requestBody.example, null, 2))
                                          }
                                          className="h-8 w-8 p-0 sm:h-9 sm:w-auto sm:px-3"
                                        >
                                          <Copy className="h-3 w-3 sm:h-4 sm:w-4" />
                                          <span className="sr-only sm:not-sr-only sm:ml-2">Copy</span>
                                        </Button>
                                      </div>
                                      <div className="bg-muted p-3 rounded-lg overflow-x-auto">
                                        <pre className="text-xs sm:text-sm">
                                          {JSON.stringify(endpoint.requestBody.example, null, 2)}
                                        </pre>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-muted-foreground text-sm">
                                    No request body required for this endpoint.
                                  </p>
                                )}
                              </TabsContent>

                              <TabsContent value="responses" className="space-y-4 mt-4">
                                {Object.entries(endpoint.responses).map(([status, response]) => (
                                  <div key={status} className="border rounded-lg p-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
                                      <Badge
                                        variant={
                                          status.startsWith("2")
                                            ? "default"
                                            : status.startsWith("4")
                                              ? "destructive"
                                              : "secondary"
                                        }
                                        className="w-fit"
                                      >
                                        {status}
                                      </Badge>
                                      <span className="font-medium text-sm sm:text-base break-words">
                                        {response.description}
                                      </span>
                                    </div>

                                    {response.example && (
                                      <div>
                                        <div className="flex items-center justify-between mb-2">
                                          <h5 className="text-sm font-medium">Example Response</h5>
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => copyToClipboard(JSON.stringify(response.example, null, 2))}
                                            className="h-8 w-8 p-0 sm:h-9 sm:w-auto sm:px-3"
                                          >
                                            <Copy className="h-3 w-3 sm:h-4 sm:w-4" />
                                            <span className="sr-only sm:not-sr-only sm:ml-2">Copy</span>
                                          </Button>
                                        </div>
                                        <div className="bg-muted p-3 rounded-lg overflow-x-auto">
                                          <pre className="text-xs sm:text-sm">
                                            {JSON.stringify(response.example, null, 2)}
                                          </pre>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </TabsContent>
                            </Tabs>
                          </CardContent>
                        </CollapsibleContent>
                      </Collapsible>
                    </Card>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        ))}
      </div>
    </div>
  )
}
