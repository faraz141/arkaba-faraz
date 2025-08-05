"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function CoursesPage() {
  const { data: session, status } = useSession();
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await fetch("/api/course-platform/courses");
        const data = await res.json();
        setCourses(data);
      } catch (error) {
        console.error("Error fetching courses:", error);
      }
    }
    if (status === "authenticated") {
      fetchCourses();
    }
  }, [status]);

  if (status !== "authenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <Card className="w-full max-w-md text-center shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-red-600">
              Access Denied
            </CardTitle>
            <CardDescription className="mt-2 text-muted-foreground">
              You need to be logged in to view the CEU Library.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => signIn()} className="w-full py-2 text-lg">
              Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <p className="text-center mt-10 text-gray-500">No courses available.</p>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-4xl font-bold text-indigo-700 mb-10 text-center">
        CEU Library
      </h1>
      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <Link
            key={course._id}
            href={`/members-portal/course-platform/courses/${course._id}`}
            className="block p-6 bg-white border rounded-lg shadow hover:shadow-md hover:bg-indigo-50 transition"
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              {course.title} ({course.contentType})
            </h2>
            <p className="text-gray-600">
              {course.description.slice(0, 100)}...
            </p>
            {course.expirationDate && (
              <p className="text-sm text-gray-500">
                Expires: {new Date(course.expirationDate).toLocaleDateString()}
              </p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
