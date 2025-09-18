"use client"

import { useEffect, useState, useMemo, useCallback } from "react"
import axios from "axios"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast" // Import useToast
import { Mail, Calendar, Search, Download, AlertTriangle, Eye, RefreshCw, X, Loader2 } from "lucide-react"
import { motion } from "framer-motion"

import EmailManagement from "./email-management" // Fixed the typo in filename

// Committee and Country Configuration
const COMMITTEES = {
  UNSC: {
    name: "UNSC",
    capacity: 30,
    countries: [],
  },
  UNGA: {
    name: "UNGA",
    capacity: 30,
    countries: [],
  },
  AIPPM: {
    name: "AIPPM",
    capacity: 30,
    countries: [],
  },
  UNHRC: {
    name: "UNHRC",
    capacity: 30,
    countries: [],
  },
  UNESCO: {
    name: "UNESCO",
    capacity: 30,
    countries: [],
  },
  UNCSW: {
    name: "UNCSW",
    capacity: 30,
    countries: [],
  },
  WHO: {
    name: "WHO",
    capacity: 30,
    countries: [],
  },
  IP: {
    name: "IP",
    capacity: 30,
    countries: [],
  },
}

// Loader Component
const Loader = () => {
  const containerVariants = {
    animate: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const dotVariants = {
    initial: {
      y: "0%",
    },
    animate: {
      y: "100%",
      transition: {
        duration: 0.5,
        yoyo: Number.POSITIVE_INFINITY,
        ease: "easeInOut",
      },
    },
  }
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-4">
      <motion.div variants={containerVariants} initial="initial" animate="animate" className="flex space-x-2">
        <motion.span variants={dotVariants} className="h-3 w-3 bg-red-600 rounded-full" />
        <motion.span variants={dotVariants} className="h-3 w-3 bg-yellow-600 rounded-full" />
        <motion.span variants={dotVariants} className="h-3 w-3 bg-blue-600 rounded-full" />
      </motion.div>
      <p className="text-gray-500 text-lg font-medium">Fetching the latest registrations...</p>
    </div>
  )
}

// Debounce hook to prevent excessive re-renders
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)
    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])
  return debouncedValue
}

// Re-factored AllocationCell component to handle a single field (country)
const AllocationCell = ({ registrationId, initialValue, onUpdate, field }) => {
  const [inputValue, setInputValue] = useState(initialValue)
  const debouncedInputValue = useDebounce(inputValue, 500)

  useEffect(() => {
    if (debouncedInputValue !== initialValue) {
      onUpdate(registrationId, field, debouncedInputValue)
    }
  }, [debouncedInputValue, initialValue, onUpdate, registrationId, field])

  const handleChange = useCallback((e) => {
    setInputValue(e.target.value)
  }, [])

  return (
    <TableCell>
      <Input
        type="text"
        value={inputValue || ""}
        onChange={handleChange}
        placeholder={`Enter ${field}...`}
        className="h-8 w-[150px]"
      />
    </TableCell>
  )
}

const AdminPanel = () => {
  const [registrations, setRegistrations] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [sortField, setSortField] = useState("createdAt")
  const [sortDirection, setSortDirection] = useState("asc")
  const [selectedRegistration, setSelectedRegistration] = useState(null)
  const [activeTab, setActiveTab] = useState("registrations")
  const [selectedCommittee, setSelectedCommittee] = useState("All")
  const [prioritySetting, setPrioritySetting] = useState("preference")
  const [loading, setLoading] = useState(true)
  const [showDuplicatesOnly, setShowDuplicatesOnly] = useState(false) // State variable is now included

  const { toast } = useToast()

  const API_URL = "https://mun-panel-backend.onrender.com/api/registrations"
  // const API_URL = "http://localhost:5000/api/registrations";

  // New function to update a single registration on the backend
  const updateRegistrationOnBackend = useCallback(
    async (registrationId, data) => {
      try {
        await axios.put(`${API_URL}/${registrationId}`, data)
        console.log(`Updated registration ${registrationId} successfully.`)
        // No need to show toast for every small update
      } catch (err) {
        console.error("Error updating registration:", err)
        toast({
          variant: "destructive",
          title: "Uh oh! Save failed.",
          description: "There was an error saving your changes. Please try again.",
        })
      }
    },
    [toast],
  )

  const fetchRegistrations = useCallback(() => {
    setLoading(true)
    axios
      .get(API_URL)
      .then((res) => {
        const sortedData = res.data.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        setRegistrations(sortedData)
      })
      .catch((err) => {
        console.error("Error fetching registrations:", err)
        toast({
          variant: "destructive",
          title: "Uh oh! Something went wrong.",
          description: "There was an error fetching data. Please try again.",
        })
      })
      .finally(() => {
        setLoading(false)
      })
  }, [toast])

  useEffect(() => {
    fetchRegistrations()
  }, [fetchRegistrations])

  // Helper to find committee ID from a preference string
  const getCommitteeIdFromPreference = useCallback((preferenceString) => {
    if (!preferenceString) return null
    const normalizedPref = preferenceString.toLowerCase().trim()
    for (const id in COMMITTEES) {
      const committee = COMMITTEES[id]
      const committeeNameLower = committee.name.toLowerCase().trim()
      const committeeIdLower = id.toLowerCase().trim()
      if (normalizedPref.includes(committeeNameLower) || normalizedPref.includes(committeeIdLower)) {
        return id
      }
    }
    return null
  }, [])

  // Allocation Logic - Now based on registrations state
  const allocationAnalysis = useMemo(() => {
    const analysis = {}
    Object.keys(COMMITTEES).forEach((committeeId) => {
      const committee = COMMITTEES[committeeId]
      const allocated = registrations.filter((r) => r.allocatedCommittee === committeeId)
      const waitlist = []
      const interested = registrations
        .filter((r) => {
          const pref1Id = getCommitteeIdFromPreference(r.committeePreference1)
          const pref2Id = getCommitteeIdFromPreference(r.committeePreference2)
          return pref1Id === committeeId || pref2Id === committeeId
        })
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

      const firstChoice = interested.filter((r) => getCommitteeIdFromPreference(r.committeePreference1) === committeeId)
      const secondChoice = interested.filter(
        (r) =>
          getCommitteeIdFromPreference(r.committeePreference2) === committeeId &&
          getCommitteeIdFromPreference(r.committeePreference1) !== committeeId,
      )

      const available = committee.capacity - allocated.length

      analysis[committeeId] = {
        ...committee,
        allocated: allocated.length,
        available,
        interested: interested.length,
        firstChoice: firstChoice.length,
        secondChoice: secondChoice.length,
        waitlist: waitlist.length,
        fillPercentage: (allocated.length / committee.capacity) * 100,
        registrations: interested,
        allocatedCountries: allocated.map((a) => a.allocatedCountry),
        availableCountries: committee.countries.filter((c) => !allocated.map((a) => a.allocatedCountry).includes(c)),
      }
    })
    return analysis
  }, [registrations, getCommitteeIdFromPreference])

  // Manual allocation function
  const allocateManually = async (registrationId, committee, country) => {
    const updatedRegistrations = registrations.map((r) =>
      r._id === registrationId
        ? {
            ...r,
            allocatedCommittee: committee,
            allocatedCountry: country,
          }
        : r,
    )
    setRegistrations(updatedRegistrations)
    await updateRegistrationOnBackend(registrationId, {
      allocatedCommittee: committee,
      allocatedCountry: country,
    })
  }

  const deallocateDelegate = async (registrationId) => {
    const updatedRegistrations = registrations.map((r) =>
      r._id === registrationId ? { ...r, allocatedCommittee: null, allocatedCountry: null } : r,
    )
    setRegistrations(updatedRegistrations)
    await updateRegistrationOnBackend(registrationId, {
      allocatedCommittee: null,
      allocatedCountry: null,
    })
  }

  // Update logic for AllocationCell
  const updateAllocation = useCallback(
    async (registrationId, field, value) => {
      const updatedRegistrations = registrations.map((r) =>
        r._id === registrationId
          ? { ...r, [field === "committee" ? "allocatedCommittee" : "allocatedCountry"]: value }
          : r,
      )
      setRegistrations(updatedRegistrations)
      await updateRegistrationOnBackend(registrationId, {
        [field === "committee" ? "allocatedCommittee" : "allocatedCountry"]: value,
      })
    },
    [registrations, updateRegistrationOnBackend],
  )

  // Export allocation results
  const exportAllocations = () => {
    const data = registrations.map((r) => {
      return {
        Name: r.fullName,
        Email: r.email,
        University: r.university,
        "Delegate Type": r.delegateType,
        "First Preference": r.committeePreference1,
        "Second Preference": r.committeePreference2,
        "Allocated Committee": r.allocatedCommittee ? COMMITTEES[r.allocatedCommittee]?.name : "Not Allocated",
        "Allocated Country": r.allocatedCountry || "Not Allocated",
        "Registration Date": new Date(r.createdAt).toLocaleDateString(),
      }
    })
    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(","),
      ...data.map((row) => headers.map((header) => `"${row[header]}"`).join(",")),
    ].join("\n")
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `cumun-allocations-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  // Duplicate detection (keeping existing logic)
  const duplicateAnalysis = useMemo(() => {
    const emailMap = new Map()
    const phoneMap = new Map()
    const nameMap = new Map()
    const duplicates = new Set()
    registrations.forEach((reg) => {
      if (emailMap.has(reg.email)) {
        duplicates.add(reg._id)
        duplicates.add(emailMap.get(reg.email))
      } else {
        emailMap.set(reg.email, reg._id)
      }
      if (phoneMap.has(reg.phoneNumber)) {
        duplicates.add(reg._id)
        duplicates.add(phoneMap.get(reg.phoneNumber))
      } else {
        phoneMap.set(reg.phoneNumber, reg._id)
      }
      const normalizedName = reg.fullName?.toLowerCase().replace(/\s+/g, " ").trim()
      if (nameMap.has(normalizedName)) {
        duplicates.add(reg._id)
        duplicates.add(nameMap.get(normalizedName))
      } else {
        nameMap.set(normalizedName, reg._id)
      }
    })
    return {
      duplicateIds: duplicates,
      totalDuplicates: duplicates.size,
    }
  }, [registrations])

  // Enhanced filtering and sorting
  const processedRegistrations = useMemo(() => {
    const filtered = registrations.filter((registration) => {
      const matchesSearch =
        searchTerm === "" ||
        registration.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        registration.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        registration.university?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        registration.phoneNumber?.includes(searchTerm)

      let matchesFilter = true
      if (filterType !== "all") {
        const selectedFilterType = filterType.toLowerCase().trim()

        if (selectedFilterType === "accommodation") {
          matchesFilter = registration.accommodationRequired === true
        } else if (selectedFilterType === "delegation") {
          const regDelegateType = registration.delegateType?.toLowerCase().trim() || ""
          matchesFilter = regDelegateType.includes("delegation")
        } else {
          const regDelegateType = registration.delegateType?.toLowerCase().trim() || ""
          matchesFilter = regDelegateType.includes(selectedFilterType)
        }
      }

      const matchesDuplicateFilter = !showDuplicatesOnly || duplicateAnalysis.duplicateIds.has(registration._id)
      return matchesSearch && matchesFilter && matchesDuplicateFilter
    })

    filtered.sort((a, b) => {
      let aVal = a[sortField]
      let bVal = b[sortField]

      if (sortField === "createdAt") {
        aVal = new Date(aVal)
        bVal = new Date(bVal)
      }

      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase()
        bVal = bVal.toLowerCase()
      }

      if (sortDirection === "asc") {
        return aVal > bVal ? 1 : -1
      } else {
        return aVal < bVal ? 1 : -1
      }
    })
    return filtered
  }, [registrations, searchTerm, filterType, sortField, sortDirection, showDuplicatesOnly, duplicateAnalysis])

  // Stats calculations
  const stats = useMemo(() => {
    const total = registrations.length
    const allocated = registrations.filter((r) => r.allocatedCommittee).length
    const waitlisted = registrations.filter((r) => !r.allocatedCommittee).length
    const pending = registrations.filter((r) => !r.allocatedCommittee && !r.allocatedCountry).length

    const firstChoiceSatisfied = registrations.filter(
      (r) => getCommitteeIdFromPreference(r.committeePreference1) === r.allocatedCommittee,
    ).length
    const secondChoiceSatisfied = registrations.filter(
      (r) =>
        getCommitteeIdFromPreference(r.committeePreference2) === r.allocatedCommittee &&
        getCommitteeIdFromPreference(r.committeePreference1) !== r.allocatedCommittee,
    ).length

    return {
      total,
      allocated,
      waitlisted,
      pending,
      allocationRate: total > 0 ? (allocated / total) * 100 : 0,
      duplicates: duplicateAnalysis.totalDuplicates,
      firstChoiceSatisfied,
      secondChoiceSatisfied,
    }
  }, [registrations, duplicateAnalysis, getCommitteeIdFromPreference])

  const getDelegateTypeBadge = (type) => {
    const colors = {
      Delegate: "bg-blue-100 text-blue-800",
      Chair: "bg-red-100 text-red-800",
      Observer: "bg-gray-100 text-gray-800",
      Press: "bg-green-100 text-green-800",
      Accommodation: "bg-purple-100 text-purple-800",
      Delegation: "bg-indigo-100 text-indigo-800",
      "Individual Delegate": "bg-blue-100 text-blue-800",
    }
    return colors[type] || "bg-gray-100 text-gray-800"
  }

  const getAllocationStatus = (registration) => {
    if (registration.allocatedCommittee) {
      return { status: "allocated", color: "bg-green-100 text-green-800" }
    }
    return { status: "pending", color: "bg-gray-100 text-gray-800" }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-red-600">CUMUN-ISTE Admin Panel</h1>
              <p className="text-gray-600 mt-2">Advanced registration management with committee allocation system</p>
              <div className="h-1 w-24 bg-yellow-600 mt-3 rounded"></div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={fetchRegistrations}
                className="text-gray-700 hover:text-gray-700 hover:bg-gray-100 bg-transparent"
                disabled={loading}
              >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                Refresh Data
              </Button>
              <Button
                variant="outline"
                onClick={exportAllocations}
                className="text-gray-700 hover:text-gray-700 hover:bg-gray-100 bg-transparent"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="registrations">Registrations</TabsTrigger>
            <TabsTrigger value="allocations">Allocations</TabsTrigger>
            <TabsTrigger value="emails">Email Management</TabsTrigger>
          </TabsList>

          <TabsContent value="emails" className="space-y-6">
            <EmailManagement
              registrations={registrations}
              allocations={Object.fromEntries(
                registrations.map((r) => [r._id, { committee: r.allocatedCommittee, country: r.allocatedCountry }]),
              )}
            />
          </TabsContent>

          {/* Registrations Tab */}
          <TabsContent value="registrations" className="space-y-6">
            {/* Duplicate Alert */}
            {stats.duplicates > 0 && (
              <Alert className="border-yellow-200 bg-yellow-50">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  <strong>{stats.duplicates} potential duplicate registrations</strong> detected. Review entries with
                  similar emails, phone numbers, or names.
                </AlertDescription>
              </Alert>
            )}
            {/* Enhanced Table */}
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                  <div>
                    <CardTitle className="text-gray-700">Registration Management</CardTitle>
                    <CardDescription className="text-gray-600">
                      {processedRegistrations.length} of {registrations.length} registrations
                    </CardDescription>
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-80">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
                      <Input
                        placeholder="Search registrations..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="all">All Types</option>
                      <option value="Delegate">Delegate</option>
                      <option value="Chair">Chair</option>
                      <option value="Observer">Observer</option>
                      <option value="Press">Press</option>
                    </select>
                    <Button
                      variant={showDuplicatesOnly ? "destructive" : "outline"}
                      onClick={() => setShowDuplicatesOnly(!showDuplicatesOnly)}
                      className="whitespace-nowrap"
                    >
                      <X className="w-4 h-4 mr-2" />
                      {showDuplicatesOnly ? "Show All" : "Show Duplicates"}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                {loading ? (
                  <Loader />
                ) : (
                  <Table>
                    <TableHeader className="bg-gray-50">
                      <TableRow className="whitespace-nowrap">
                        <TableHead className="w-[200px] font-semibold text-gray-700">
                          Name
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSortField("fullName")
                              setSortDirection(sortDirection === "asc" ? "desc" : "asc")
                            }}
                          >
                            {sortField === "fullName" ? (sortDirection === "asc" ? "▲" : "▼") : "↕"}
                          </Button>
                        </TableHead>
                        <TableHead className="font-semibold text-gray-700">Contact</TableHead>
                        <TableHead className="font-semibold text-gray-700">University</TableHead>
                        <TableHead className="font-semibold text-gray-700">Type</TableHead>
                        <TableHead className="font-semibold text-gray-700">Preferences</TableHead>
                        <TableHead className="font-semibold text-gray-700">
                          Registration Date
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSortField("createdAt")
                              setSortDirection(sortDirection === "asc" ? "desc" : "asc")
                            }}
                          >
                            {sortField === "createdAt" ? (sortDirection === "asc" ? "▲" : "▼") : "↕"}
                          </Button>
                        </TableHead>
                        <TableHead className="font-semibold text-gray-700 text-center">Status</TableHead>
                        <TableHead className="font-semibold text-gray-700 text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {processedRegistrations.length > 0 ? (
                        processedRegistrations.map((registration) => (
                          <motion.tr
                            key={registration._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                            className={`${duplicateAnalysis.duplicateIds.has(registration._id) ? "bg-yellow-50" : "hover:bg-gray-50"}`}
                          >
                            <TableCell className="font-medium">
                              {registration.fullName}
                              {duplicateAnalysis.duplicateIds.has(registration._id) && (
                                <span className="ml-2 text-yellow-600">(Duplicate)</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="text-sm text-gray-600">
                                  <Mail className="h-3 w-3 inline-block mr-1" />
                                  {registration.email}
                                </span>
                                <span className="text-sm text-gray-600">
                                  <Calendar className="h-3 w-3 inline-block mr-1" />
                                  {registration.phoneNumber}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>{registration.university}</TableCell>
                            <TableCell>
                              <Badge className={getDelegateTypeBadge(registration.delegateType)}>
                                {registration.delegateType}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              <p>1st: {registration.committeePreference1 || "N/A"}</p>
                              <p>2nd: {registration.committeePreference2 || "N/A"}</p>
                            </TableCell>
                            <TableCell>{new Date(registration.createdAt).toLocaleString()}</TableCell>
                            <TableCell className="text-center">
                              <Badge className={getAllocationStatus(registration).color}>
                                {getAllocationStatus(registration).status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" onClick={() => setSelectedRegistration(registration)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </motion.tr>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center">
                            No registrations found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Allocations Tab */}
          <TabsContent value="allocations" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Delegate Allocations</CardTitle>
                  <div className="flex gap-2">
                    <Select value={selectedCommittee} onValueChange={setSelectedCommittee}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Filter by Committee" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Committees</SelectItem>
                        {Object.keys(COMMITTEES).map((id) => (
                          <SelectItem key={id} value={id}>
                            {COMMITTEES[id].name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>1st Preference</TableHead>
                      <TableHead>2nd Preference</TableHead>
                      <TableHead className="w-[150px]">Allocated Committee</TableHead>
                      <TableHead className="w-[150px]">Allocated Country</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {processedRegistrations
                      .filter((r) => selectedCommittee === "All" || r.allocatedCommittee === selectedCommittee)
                      .map((registration) => (
                        <TableRow key={registration._id}>
                          <TableCell>{registration.fullName}</TableCell>
                          <TableCell>{registration.email}</TableCell>
                          <TableCell className="text-xs">{registration.committeePreference1}</TableCell>
                          <TableCell className="text-xs">{registration.committeePreference2}</TableCell>

                          {/* New Committee Dropdown */}
                          <TableCell>
                            <Select
                              value={registration.allocatedCommittee || ""}
                              onValueChange={(value) =>
                                allocateManually(registration._id, value, registration.allocatedCountry)
                              }
                            >
                              <SelectTrigger className="w-[150px] h-8">
                                <SelectValue placeholder="Select Committee" />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.keys(COMMITTEES).map((committeeId) => (
                                  <SelectItem key={committeeId} value={committeeId}>
                                    {COMMITTEES[committeeId].name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>

                          {/* New Country Input Field */}
                          <AllocationCell
                            registrationId={registration._id}
                            initialValue={registration.allocatedCountry}
                            onUpdate={updateAllocation}
                            field="country"
                          />

                          <TableCell>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => deallocateDelegate(registration._id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email Management Tab */}
          <TabsContent value="emails" className="space-y-6">
            <EmailManagement
              registrations={registrations}
              allocations={Object.fromEntries(
                registrations.map((r) => [r._id, { committee: r.allocatedCommittee, country: r.allocatedCountry }]),
              )}
            />
          </TabsContent>
        </Tabs>

        {/* Modal for viewing registration details */}
        {selectedRegistration && (
          <Dialog open={!!selectedRegistration} onOpenChange={() => setSelectedRegistration(null)}>
            <DialogContent className="max-w-2xl overflow-y-auto max-h-[80vh]">
              <DialogHeader>
                <DialogTitle>Registration Details</DialogTitle>
                <DialogDescription className="mt-2 text-gray-500">
                  <p>ID: {selectedRegistration._id}</p>
                  <p>Registered on: {new Date(selectedRegistration.createdAt).toLocaleString()}</p>
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-700">Name</p>
                  <p className="text-gray-900">{selectedRegistration.fullName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-700">Email</p>
                  <p className="text-gray-900">{selectedRegistration.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-700">Phone</p>
                  <p className="text-gray-900">{selectedRegistration.phoneNumber}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-700">University</p>
                  <p className="text-gray-900">{selectedRegistration.university}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-700">Delegate Type</p>
                  <p className="text-gray-900">{selectedRegistration.delegateType}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-700">Accommodation</p>
                  <p className="text-gray-900">{selectedRegistration.accommodationRequired ? "Yes" : "No"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-700">1st Preference</p>
                  <p className="text-gray-900">{selectedRegistration.committeePreference1}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-700">2nd Preference</p>
                  <p className="text-gray-900">{selectedRegistration.committeePreference2}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-700">Allocated Committee</p>
                  <p className="text-gray-900">{selectedRegistration.allocatedCommittee || "Not Allocated"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-700">Allocated Country</p>
                  <p className="text-gray-900">{selectedRegistration.allocatedCountry || "Not Allocated"}</p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  )
}

export default AdminPanel
