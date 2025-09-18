"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Mail, Send, Users } from "lucide-react"

interface EmailManagementProps {
  registrations: any[]
  allocations: Record<string, { committee: string; country: string }>
}

const EmailManagement = ({ registrations, allocations }: EmailManagementProps) => {
  const [selectedTemplate, setSelectedTemplate] = useState("welcome")
  const [emailSubject, setEmailSubject] = useState("")
  const [emailBody, setEmailBody] = useState("")
  const [selectedRecipients, setSelectedRecipients] = useState("all")
  const [customFilter, setCustomFilter] = useState("")
  const [sendingStatus, setSendingStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")

  // Email templates
  const emailTemplates = {
    welcome: {
      subject: "Welcome to CUMUN-ISTE 2024",
      body: `Dear {name},

Thank you for registering for CUMUN-ISTE 2024! We're excited to have you join us for this prestigious Model United Nations conference.

Your registration details:
- University: {university}
- Delegate Type: {delegateType}
- Committee Preferences: {preferences}

We will notify you about committee allocations soon. In the meantime, please prepare for an engaging and educational experience.

Best regards,
CUMUN-ISTE Organizing Committee`,
    },
    allocation: {
      subject: "Committee Allocation - CUMUN-ISTE 2024",
      body: `Dear {name},

We're pleased to inform you about your committee allocation for CUMUN-ISTE 2024:

Committee: {allocatedCommittee}
Country/Position: {allocatedCountry}

Please prepare thoroughly for your assigned role. Detailed committee guides and position papers will be shared soon.

Looking forward to seeing you at the conference!

Best regards,
CUMUN-ISTE Organizing Committee`,
    },
    reminder: {
      subject: "Important Reminder - CUMUN-ISTE 2024",
      body: `Dear {name},

This is a friendly reminder about CUMUN-ISTE 2024. Please ensure you have:

✓ Completed your registration
✓ Reviewed your committee allocation
✓ Prepared your position paper
✓ Arranged accommodation (if required)

If you have any questions, please don't hesitate to contact us.

Best regards,
CUMUN-ISTE Organizing Committee`,
    },
    custom: {
      subject: "",
      body: "",
    },
  }

  // Filter recipients based on selection
  const filteredRecipients = useMemo(() => {
    let filtered = registrations

    switch (selectedRecipients) {
      case "allocated":
        filtered = registrations.filter((r) => r.allocatedCommittee)
        break
      case "unallocated":
        filtered = registrations.filter((r) => !r.allocatedCommittee)
        break
      case "accommodation":
        filtered = registrations.filter((r) => r.accommodationRequired)
        break
      case "delegates":
        filtered = registrations.filter((r) => r.delegateType?.toLowerCase().includes("delegate"))
        break
      case "chairs":
        filtered = registrations.filter((r) => r.delegateType?.toLowerCase().includes("chair"))
        break
      case "custom":
        if (customFilter) {
          filtered = registrations.filter(
            (r) =>
              r.fullName?.toLowerCase().includes(customFilter.toLowerCase()) ||
              r.email?.toLowerCase().includes(customFilter.toLowerCase()) ||
              r.university?.toLowerCase().includes(customFilter.toLowerCase()),
          )
        }
        break
      default:
        filtered = registrations
    }

    return filtered
  }, [registrations, selectedRecipients, customFilter])

  // Handle template selection
  const handleTemplateChange = (template: string) => {
    setSelectedTemplate(template)
    const templateData = emailTemplates[template as keyof typeof emailTemplates]
    setEmailSubject(templateData.subject)
    setEmailBody(templateData.body)
  }

  // Replace placeholders in email content
  const replacePlaceholders = (content: string, registration: any) => {
    return content
      .replace(/{name}/g, registration.fullName || "Participant")
      .replace(/{university}/g, registration.university || "N/A")
      .replace(/{delegateType}/g, registration.delegateType || "N/A")
      .replace(
        /{preferences}/g,
        `${registration.committeePreference1 || "N/A"}, ${registration.committeePreference2 || "N/A"}`,
      )
      .replace(/{allocatedCommittee}/g, registration.allocatedCommittee || "Not yet allocated")
      .replace(/{allocatedCountry}/g, registration.allocatedCountry || "Not yet allocated")
  }

  // Simulate sending emails
  const handleSendEmails = async () => {
    setSendingStatus("sending")

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 2000))

    try {
      // In a real implementation, this would call your email service API
      console.log("Sending emails to:", filteredRecipients.length, "recipients")
      console.log("Subject:", emailSubject)
      console.log("Body preview:", emailBody.substring(0, 100) + "...")

      setSendingStatus("sent")
      setTimeout(() => setSendingStatus("idle"), 3000)
    } catch (error) {
      setSendingStatus("error")
      setTimeout(() => setSendingStatus("idle"), 3000)
    }
  }

  // Get status badge for sending
  const getStatusBadge = () => {
    switch (sendingStatus) {
      case "sending":
        return <Badge className="bg-blue-100 text-blue-800">Sending...</Badge>
      case "sent":
        return <Badge className="bg-green-100 text-green-800">Sent Successfully</Badge>
      case "error":
        return <Badge className="bg-red-100 text-red-800">Send Failed</Badge>
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Management
          </CardTitle>
          <CardDescription>Send bulk emails to registered participants with customizable templates</CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="compose" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="compose">Compose Email</TabsTrigger>
          <TabsTrigger value="recipients">Recipients ({filteredRecipients.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="compose" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Email Composition */}
            <Card>
              <CardHeader>
                <CardTitle>Email Composition</CardTitle>
                <CardDescription>Choose a template or create a custom email</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Template Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Template</label>
                  <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select template" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="welcome">Welcome Email</SelectItem>
                      <SelectItem value="allocation">Committee Allocation</SelectItem>
                      <SelectItem value="reminder">Conference Reminder</SelectItem>
                      <SelectItem value="custom">Custom Email</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Subject */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subject</label>
                  <Input
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Enter email subject"
                  />
                </div>

                {/* Body */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Body</label>
                  <Textarea
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Enter email content"
                    rows={12}
                    className="resize-none"
                  />
                  <p className="text-xs text-gray-500">
                    Available placeholders: {"{name}"}, {"{university}"}, {"{delegateType}"}, {"{preferences}"},{" "}
                    {"{allocatedCommittee}"}, {"{allocatedCountry}"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Recipient Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Recipient Selection</CardTitle>
                <CardDescription>Choose who will receive this email</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Recipient Filter */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Recipient Group</label>
                  <Select value={selectedRecipients} onValueChange={setSelectedRecipients}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select recipients" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Participants ({registrations.length})</SelectItem>
                      <SelectItem value="allocated">
                        Allocated Participants ({registrations.filter((r) => r.allocatedCommittee).length})
                      </SelectItem>
                      <SelectItem value="unallocated">
                        Unallocated Participants ({registrations.filter((r) => !r.allocatedCommittee).length})
                      </SelectItem>
                      <SelectItem value="accommodation">
                        Accommodation Required ({registrations.filter((r) => r.accommodationRequired).length})
                      </SelectItem>
                      <SelectItem value="delegates">
                        Delegates (
                        {registrations.filter((r) => r.delegateType?.toLowerCase().includes("delegate")).length})
                      </SelectItem>
                      <SelectItem value="chairs">
                        Chairs ({registrations.filter((r) => r.delegateType?.toLowerCase().includes("chair")).length})
                      </SelectItem>
                      <SelectItem value="custom">Custom Filter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Custom Filter */}
                {selectedRecipients === "custom" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Custom Filter</label>
                    <Input
                      value={customFilter}
                      onChange={(e) => setCustomFilter(e.target.value)}
                      placeholder="Search by name, email, or university"
                    />
                  </div>
                )}

                {/* Recipient Count */}
                <Alert>
                  <Users className="h-4 w-4" />
                  <AlertDescription>
                    <strong>{filteredRecipients.length}</strong> recipients selected
                  </AlertDescription>
                </Alert>

                {/* Send Button */}
                <div className="space-y-3">
                  <Button
                    onClick={handleSendEmails}
                    disabled={
                      !emailSubject || !emailBody || filteredRecipients.length === 0 || sendingStatus === "sending"
                    }
                    className="w-full"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {sendingStatus === "sending" ? "Sending..." : `Send to ${filteredRecipients.length} Recipients`}
                  </Button>

                  {getStatusBadge()}
                </div>

                {/* Preview */}
                {filteredRecipients.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email Preview (First Recipient)</label>
                    <div className="p-3 bg-gray-50 rounded-md text-sm">
                      <p>
                        <strong>To:</strong> {filteredRecipients[0]?.email}
                      </p>
                      <p>
                        <strong>Subject:</strong> {replacePlaceholders(emailSubject, filteredRecipients[0])}
                      </p>
                      <div className="mt-2 max-h-32 overflow-y-auto">
                        <pre className="whitespace-pre-wrap text-xs">
                          {replacePlaceholders(emailBody, filteredRecipients[0]).substring(0, 200)}
                          {emailBody.length > 200 && "..."}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="recipients" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Selected Recipients</CardTitle>
              <CardDescription>{filteredRecipients.length} participants will receive this email</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>University</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRecipients.slice(0, 50).map((recipient) => (
                      <TableRow key={recipient._id}>
                        <TableCell className="font-medium">{recipient.fullName}</TableCell>
                        <TableCell>{recipient.email}</TableCell>
                        <TableCell>{recipient.university}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{recipient.delegateType}</Badge>
                        </TableCell>
                        <TableCell>
                          {recipient.allocatedCommittee ? (
                            <Badge className="bg-green-100 text-green-800">Allocated</Badge>
                          ) : (
                            <Badge className="bg-gray-100 text-gray-800">Pending</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredRecipients.length > 50 && (
                  <p className="text-sm text-gray-500 mt-4 text-center">
                    Showing first 50 recipients. Total: {filteredRecipients.length}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default EmailManagement
