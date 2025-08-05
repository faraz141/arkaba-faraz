async function getJobs() {
  const res = await fetch("http://localhost:3000/api/jobs", {
    cache: "no-store",
  });
  return res.json();
}

export default async function JobsPage() {
  const jobs = await getJobs();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-6 text-gray-900">
          Available Jobs
        </h1>
        {jobs.length === 0 ? (
          <div className="bg-white rounded-lg shadow border border-gray-200 p-6 sm:p-8 text-center text-gray-500">
            <p className="text-sm sm:text-base">
              No jobs available at the moment.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="bg-white rounded-lg shadow border border-gray-200 p-4 sm:p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                      {job.title}
                    </h2>
                    {job.approved && (
                      <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-1">
                        Approved
                      </span>
                    )}
                    <p className="mt-2 text-xs sm:text-sm text-gray-600 line-clamp-3">
                      {job.description}
                    </p>
                    <p className="mt-2 text-xs sm:text-sm text-gray-500">
                      <span className="font-medium">{job.company}</span> •{" "}
                      {job.location}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-gray-500">
                      Salary: {job.salary || "Not specified"}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-gray-500">
                      Type: {job.jobType}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-gray-500">
                      Deadline:{" "}
                      {job.applicationDeadline
                        ? new Date(job.applicationDeadline).toLocaleDateString()
                        : "Not specified"}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-gray-500">
                      Contact: {job.contactEmail || "Not specified"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
