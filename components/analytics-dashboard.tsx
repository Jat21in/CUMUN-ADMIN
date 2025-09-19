"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts"
import { Users, UserCheck, Clock, TrendingUp, Building, Award } from "lucide-react"

const COLORS = ["#dc2626", "#ea580c", "#d97706", "#ca8a04", "#65a30d", "#16a34a", "#059669", "#0891b2"]

const AnalyticsDashboard = ({ registrations, committees }) => {
  const analytics = useMemo(() => {
    const total = registrations.length
    const allocated = registrations.filter((r) => r.allocatedCommittee).length
    const pending = total - allocated

    // Committee distribution
    const committeeStats = Object.keys(committees).map((committeeId) => {
      const committee = committees[committeeId]
      const allocatedCount = registrations.filter((r) => r.allocatedCommittee === committeeId).length
      const interestedCount = registrations.filter(
        (r) =>
          r.committeePreference1?.toLowerCase().includes(committee.name.toLowerCase()) ||
          r.committeePreference2?.toLowerCase().includes(committee.name.toLowerCase()),
      ).length

      return {
        name: committee.name,
        allocated: allocatedCount,
        capacity: committee.capacity,
        interested: interestedCount,
        fillRate: (allocatedCount / committee.capacity) * 100,
        available: committee.capacity - allocatedCount,
      }
    })

    // Registration timeline (by day)
    const registrationsByDate = registrations.reduce((acc, reg) => {
      const date = new Date(reg.createdAt).toLocaleDateString()
      acc[date] = (acc[date] || 0) + 1
      return acc
    }, {})

    const timelineData = Object.entries(registrationsByDate)
      .sort(([a], [b]) => new Date(a) - new Date(b))
      .map(([date, count], index, arr) => ({
        date,
        registrations: count,
        cumulative: arr.slice(0, index + 1).reduce((sum, [, c]) => sum + c, 0),
      }))

    // Delegate type distribution
    const delegateTypes = registrations.reduce((acc, reg) => {
      const type = reg.delegateType || "Unknown"
      acc[type] = (acc[type] || 0) + 1
      return acc
    }, {})

    const delegateTypeData = Object.entries(delegateTypes).map(([type, count]) => ({
      name: type,
      value: count,
      percentage: (count / total) * 100,
    }))

    // University distribution (top 10)
    const universities = registrations.reduce((acc, reg) => {
      const uni = reg.university || "Unknown"
      acc[uni] = (acc[uni] || 0) + 1
      return acc
    }, {})

    const topUniversities = Object.entries(universities)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }))

    // Accommodation stats
    const accommodationRequired = registrations.filter((r) => r.accommodationRequired).length
    const accommodationRate = (accommodationRequired / total) * 100

    // Preference satisfaction
    const firstChoiceSatisfied = registrations.filter(
      (r) =>
        r.allocatedCommittee &&
        r.committeePreference1?.toLowerCase().includes(committees[r.allocatedCommittee]?.name.toLowerCase()),
    ).length

    const secondChoiceSatisfied = registrations.filter(
      (r) =>
        r.allocatedCommittee &&
        !r.committeePreference1?.toLowerCase().includes(committees[r.allocatedCommittee]?.name.toLowerCase()) &&
        r.committeePreference2?.toLowerCase().includes(committees[r.allocatedCommittee]?.name.toLowerCase()),
    ).length

    return {
      overview: {
        total,
        allocated,
        pending,
        allocationRate: (allocated / total) * 100,
        accommodationRequired,
        accommodationRate,
        firstChoiceSatisfied,
        secondChoiceSatisfied,
      },
      committees: committeeStats,
      timeline: timelineData,
      delegateTypes: delegateTypeData,
      universities: topUniversities,
    }
  }, [registrations, committees])

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{analytics.overview.total}</div>
            <p className="text-xs text-muted-foreground">
              +{analytics.timeline[analytics.timeline.length - 1]?.registrations || 0} today
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Allocated Delegates</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{analytics.overview.allocated}</div>
            <p className="text-xs text-muted-foreground">
              {analytics.overview.allocationRate.toFixed(1)}% allocation rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Allocation</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{analytics.overview.pending}</div>
            <p className="text-xs text-muted-foreground">
              {(100 - analytics.overview.allocationRate).toFixed(1)}% remaining
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accommodation Requests</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{analytics.overview.accommodationRequired}</div>
            <p className="text-xs text-muted-foreground">{analytics.overview.accommodationRate.toFixed(1)}% of total</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Committee Allocation Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Committee Allocation Status</CardTitle>
            <CardDescription>Current allocation vs capacity for each committee</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.committees}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="allocated" fill="#dc2626" name="Allocated" />
                <Bar dataKey="available" fill="#e5e7eb" name="Available" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Registration Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Registration Timeline</CardTitle>
            <CardDescription>Daily registrations and cumulative total</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics.timeline}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="cumulative" stroke="#dc2626" fill="#fecaca" name="Cumulative" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Delegate Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Delegate Type Distribution</CardTitle>
            <CardDescription>Breakdown by participant type</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.delegateTypes}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.delegateTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Universities */}
        <Card>
          <CardHeader>
            <CardTitle>Top Universities</CardTitle>
            <CardDescription>Universities with most registrations</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.universities} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="count" fill="#dc2626" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Committee Details */}
      <Card>
        <CardHeader>
          <CardTitle>Committee Performance Metrics</CardTitle>
          <CardDescription>Detailed breakdown of each committee's allocation status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {analytics.committees.map((committee, index) => (
              <div key={committee.name} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-sm">{committee.name}</h3>
                  <Badge
                    variant={committee.fillRate > 80 ? "default" : committee.fillRate > 50 ? "secondary" : "outline"}
                  >
                    {committee.fillRate.toFixed(0)}%
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Allocated: {committee.allocated}</span>
                    <span>Capacity: {committee.capacity}</span>
                  </div>
                  <Progress value={committee.fillRate} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Interested: {committee.interested}</span>
                    <span>Available: {committee.available}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Preference Satisfaction */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">1st Choice Satisfied</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{analytics.overview.firstChoiceSatisfied}</div>
            <p className="text-xs text-muted-foreground">
              {((analytics.overview.firstChoiceSatisfied / analytics.overview.allocated) * 100).toFixed(1)}% of
              allocated
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">2nd Choice Satisfied</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{analytics.overview.secondChoiceSatisfied}</div>
            <p className="text-xs text-muted-foreground">
              {((analytics.overview.secondChoiceSatisfied / analytics.overview.allocated) * 100).toFixed(1)}% of
              allocated
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfaction Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {(
                ((analytics.overview.firstChoiceSatisfied + analytics.overview.secondChoiceSatisfied) /
                  analytics.overview.allocated) *
                100
              ).toFixed(1)}
              %
            </div>
            <p className="text-xs text-muted-foreground">Overall preference satisfaction</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AnalyticsDashboard
