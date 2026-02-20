"use client"

import { useState, useEffect } from "react"
import { supabase } from "../lib/supabase"
import { UserButton, useUser } from "@clerk/nextjs"

const STATUSES = ["Applied", "Interview", "Offer", "Rejected"]

const STATUS_STYLES = {
  Applied: "bg-blue-100 text-blue-700",
  Interview: "bg-yellow-100 text-yellow-700",
  Offer: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
}

export default function Home() {
  const { user } = useUser()
  const [title, setTitle] = useState("")
  const [company, setCompany] = useState("")
  const [notes, setNotes] = useState("")
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [description, setDescription] = useState("")
  const [extracting, setExtracting] = useState(false)

  useEffect(() => {
    if (user) fetchJobs()
  }, [user])
async function fetchJobs() {
  setLoading(true)
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching jobs:", JSON.stringify(error))
    console.error("Error details:", error.message, error.code, error.hint)
  }
  else setJobs(data)
  setLoading(false)
}

  async function handleAddJob() {
    if (!title || !company) return

    const { data, error } = await supabase
      .from("jobs")
      .insert([{ title, company, status: "Applied", notes, user_id: user.id }])
      .select()

    if (error) console.error("Error adding job:", error)
    else {
      setJobs([data[0], ...jobs])
      setTitle("")
      setCompany("")
      setNotes("")
    }
  }

  async function handleStatusChange(id, newStatus) {
    const { error } = await supabase
      .from("jobs")
      .update({ status: newStatus })
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) console.error("Error updating status:", error)
    else setJobs(jobs.map((job) => job.id === id ? { ...job, status: newStatus } : job))
  }

  async function handleDeleteJob(id) {
    const { error } = await supabase
      .from("jobs")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) console.error("Error deleting job:", error)
    else setJobs(jobs.filter((job) => job.id !== id))
  }

  async function handleExtract() {
    if (!description) return
    setExtracting(true)

    const res = await fetch("/api/extract-job", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    })

    const data = await res.json()
    if (data.title) setTitle(data.title)
    if (data.company) setCompany(data.company)
    setDescription("")
    setExtracting(false)
  }

  return (
    <main className="max-w-3xl mx-auto p-8">

      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-3xl font-bold">Job Tracker</h1>
        <UserButton afterSignOutUrl="/"/>
      </div>
      <p className="text-gray-500 mb-8">Welcome, {user?.firstName}! Track your job applications.</p>

      {/* Add Job Form */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-8">
        <h2 className="text-lg font-semibold mb-4">Add a Job</h2>

        <div className="flex flex-col gap-4">

          {/* AI Extractor */}
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex flex-col gap-3">
            <p className="text-sm font-medium text-blue-700">✨ Paste a job description and let AI fill the form</p>
            <textarea
              placeholder="Paste the full job description here..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="border border-blue-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <button
              onClick={handleExtract}
              disabled={extracting || !description}
              className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {extracting ? "Extracting..." : "Extract with AI"}
            </button>
          </div>

          <input
            type="text"
            placeholder="Job title (e.g. Frontend Developer)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            placeholder="Company name"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            placeholder="Notes (interview details, contacts, deadlines...)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
          <button
            onClick={handleAddJob}
            className="bg-blue-600 text-white rounded-lg px-4 py-2 font-medium hover:bg-blue-700 transition"
          >
            Add Application
          </button>
        </div>
      </div>

      {/* Job List */}
      <div className="flex flex-col gap-3">
        {loading && (
          <p className="text-gray-400 text-center py-8">Loading your applications...</p>
        )}

        {!loading && jobs.length === 0 && (
          <p className="text-gray-400 text-center py-8">No applications yet. Add your first one above!</p>
        )}

        {jobs.map((job) => (
          <div key={job.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold text-gray-900">{job.title}</p>
                <p className="text-gray-500 text-sm">{job.company}</p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={job.status}
                  onChange={(e) => handleStatusChange(job.id, e.target.value)}
                  className={`text-xs font-medium px-3 py-1 rounded-full border-0 cursor-pointer focus:outline-none ${STATUS_STYLES[job.status]}`}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>

                <button
                  onClick={() => handleDeleteJob(job.id)}
                  className="text-gray-300 hover:text-red-500 transition text-lg font-bold"
                >
                  ×
                </button>
              </div>
            </div>

            {job.notes && (
              <p className="text-gray-400 text-sm mt-3 border-t border-gray-100 pt-3">{job.notes}</p>
            )}
          </div>
        ))}
      </div>
    </main>
  )
}