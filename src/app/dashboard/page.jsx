// 'use client';

// import { useEffect, useState } from 'react';

// export default function DashboardPage() {
//   const [stats, setStats] = useState({
//     totalJobs: 0,
//     totalMessages: 0,
//     messagesToday: 0,
//     messagesThisWeek: 0,
//     totalMembers: 0,
//     signupsToday: 0,
//     signupsThisWeek: 0,
//   });

//   useEffect(() => {
//     const fetchStats = async () => {
//       const res = await fetch('/api/dashboard-stats');
//       const data = await res.json();
//       setStats(data);
//     };
//     fetchStats();
//   }, []);

//   return (
//     <div className="p-6">
//       <h1 className="text-2xl font-bold mb-2">Dashboard Overview</h1>
//       <p className="text-gray-600 mb-6">Welcome to your ArkABA admin dashboard</p>

//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//         <Card title="Total Jobs" value={stats.totalJobs} />
//         <Card title="Total Messages" value={stats.totalMessages} />
//         <Card title="Messages Today" value={stats.messagesToday} />
//         <Card title="Messages This Week" value={stats.messagesThisWeek} />
//         <Card title="Total Members" value={stats.totalMembers} />
//         <Card title="Signups Today" value={stats.signupsToday} />
//         <Card title="Signups This Week" value={stats.signupsThisWeek} />
//       </div>
//     </div>
//   );
// }

// function Card({ title, value }) {
//   return (
//     <div className="p-4 border rounded shadow-sm bg-white">
//       <h3 className="text-lg font-semibold">{title}</h3>
//       <p className="text-xl font-bold  text-red-600 mt-1">{value}</p>
//     </div>
//   );
// }



"use client";

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Briefcase, MessageSquare, Users, TrendingUp, UserPlus } from "lucide-react"

// DashboardCard component (now inline in this file)
function DashboardCard({ title, value, icon: Icon }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-red-400 ">{value}</div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalMessages: 0,
    messagesToday: 0,
    messagesThisWeek: 0,
    totalMembers: 0,
    signupsToday: 0,
    signupsThisWeek: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/dashboard-stats")
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`)
        }
        const data = await res.json()
        setStats(data)
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error)
        // Optionally set some default or error state for stats
      }
    }
    fetchStats()
  }, [])

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Dashboard Overview</CardTitle>
          <CardDescription>Welcome to your ArkABA admin dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <DashboardCard title="Total Jobs" value={stats.totalJobs} icon={Briefcase} />
            <DashboardCard title="Total Messages" value={stats.totalMessages} icon={MessageSquare} />
            <DashboardCard title="Messages Today" value={stats.messagesToday} icon={TrendingUp} />
            <DashboardCard title="Messages This Week" value={stats.messagesThisWeek} icon={TrendingUp} />
            <DashboardCard title="Total Members" value={stats.totalMembers} icon={Users} />
            <DashboardCard title="Signups Today" value={stats.signupsToday} icon={UserPlus} />
            <DashboardCard title="Signups This Week" value={stats.signupsThisWeek} icon={UserPlus} />
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
