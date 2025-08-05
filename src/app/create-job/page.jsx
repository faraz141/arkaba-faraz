"use client";
import { useState } from "react";
import {
  Briefcase,
  FileText,
  MapPin,
  DollarSign,
  Clock,
  Mail,
} from "lucide-react";

export default function CreateJobPage() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    company: "",
    location: "",
    salary: "",
    jobType: "Full-time",
    applicationDeadline: "",
    contactEmail: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch("/api/jobs", {
      method: "POST",
      body: JSON.stringify(form),
    });
    alert("Job submitted for approval!");
    setForm({
      title: "",
      description: "",
      company: "",
      location: "",
      salary: "",
      jobType: "Full-time",
      applicationDeadline: "",
      contactEmail: "",
    });
  };

  return (
    <div className="p-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">Post a Job</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Job Title Field */}
        <div className="space-y-1">
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700"
          >
            Job Title *
          </label>
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Briefcase className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              id="title"
              placeholder="Senior Behavior Analyst"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-sm"
              required
            />
          </div>
        </div>

        {/* Description Field */}
        <div className="space-y-1">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700"
          >
            Description *
          </label>
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 pt-2 flex items-start pointer-events-none">
              <FileText className="h-5 w-5 text-gray-400" />
            </div>
            <textarea
              id="description"
              rows={4}
              placeholder="Detailed job description, responsibilities, and requirements..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-sm"
              required
            />
          </div>
        </div>

        {/* Company and Location Fields */}
        <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2">
          {/* Company Field */}
          <div className="space-y-1">
            <label
              htmlFor="company"
              className="block text-sm font-medium text-gray-700"
            >
              Company *
            </label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Briefcase className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                id="company"
                placeholder="Company name"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-sm"
                required
              />
            </div>
          </div>

          {/* Location Field */}
          <div className="space-y-1">
            <label
              htmlFor="location"
              className="block text-sm font-medium text-gray-700"
            >
              Location *
            </label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                id="location"
                placeholder="City, State or Remote"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-sm"
                required
              />
            </div>
          </div>
        </div>

        {/* Salary Field */}
        <div className="space-y-1">
          <label
            htmlFor="salary"
            className="block text-sm font-medium text-gray-700"
          >
            Salary
          </label>
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <DollarSign className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              id="salary"
              placeholder="$50,000 - $70,000"
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
              className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-sm"
            />
          </div>
        </div>

        {/* Job Type Field */}
        <div className="space-y-1">
          <label
            htmlFor="jobType"
            className="block text-sm font-medium text-gray-700"
          >
            Job Type
          </label>
          <div className="relative rounded-md shadow-sm">
            <select
              id="jobType"
              value={form.jobType}
              onChange={(e) => setForm({ ...form, jobType: e.target.value })}
              className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-sm appearance-none"
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </div>
        </div>

        {/* Application Deadline Field */}
        <div className="space-y-1">
          <label
            htmlFor="applicationDeadline"
            className="block text-sm font-medium text-gray-700"
          >
            Application Deadline
          </label>
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Clock className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="date"
              id="applicationDeadline"
              value={form.applicationDeadline}
              onChange={(e) =>
                setForm({ ...form, applicationDeadline: e.target.value })
              }
              className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-sm"
            />
          </div>
        </div>

        {/* Contact Email Field */}
        <div className="space-y-1">
          <label
            htmlFor="contactEmail"
            className="block text-sm font-medium text-gray-700"
          >
            Contact Email
          </label>
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="email"
              id="contactEmail"
              placeholder="email@example.com"
              value={form.contactEmail}
              onChange={(e) =>
                setForm({ ...form, contactEmail: e.target.value })
              }
              className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          Submit
        </button>
      </form>
    </div>
  );
}
