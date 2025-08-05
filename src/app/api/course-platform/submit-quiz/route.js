import { NextResponse } from "next/server";
import { connect } from "@/lib/mongodb/mongoose";
import Course from "@/lib/models/course";
import QuizResponse from "@/lib/models/quizResponse";
import { promises as fs } from "fs";
import path from "path";

export async function POST(req) {
  try {
         const { courseId, answers, userId, studentName = "Anonymous User", bacbNumber = "AB1000001" } = await req.json();
     
     console.log("Quiz submission data:", { courseId, userId, studentName, bacbNumber });

    if (!userId || !courseId || !answers) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    await connect();
    const course = await Course.findById(courseId);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const currentDate = new Date();
    if (course.expirationDate && course.expirationDate < currentDate) {
      return NextResponse.json(
        { error: "Course has expired" },
        { status: 410 }
      );
    }

    let score = 0;
    course.quiz.forEach((question, index) => {
      if (
        question.correctAnswer.trim().toLowerCase() ===
        answers[index]?.trim().toLowerCase()
      ) {
        score++;
      }
    });

    const passThreshold = 0.7;
    const passed = score / course.quiz.length >= passThreshold;

    let certificateUrl = null;
    if (passed) {
      try {
        const fileName = `certificate_${userId}_${courseId}.html`;
        const filePath = path.join(
          process.cwd(),
          "public",
          "certificates",
          fileName
        );
        
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        
        // Create HTML certificate
        const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Learning Continuing Education</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background: white;
            color: #333;
        }
        .certificate {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border: 2px solid #ddd;
            padding: 40px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
        }
        .main-title {
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .provider-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
        }
        .section {
            margin-bottom: 25px;
        }
        .section-title {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 15px;
            text-align: center;
            background: #f0f0f0;
            padding: 8px;
        }
        .field-row {
            display: flex;
            gap: 20px;
            margin-bottom: 15px;
        }
        .field {
            flex: 1;
        }
        .field-label {
            font-weight: bold;
            margin-bottom: 5px;
            display: block;
        }
        .field-value {
            border: 1px solid #ccc;
            padding: 8px;
            background: #f9f9f9;
            min-height: 20px;
        }
        .single-field {
            margin-bottom: 15px;
        }
        .signature-section {
            margin-top: 30px;
            border-top: 1px solid #ccc;
            padding-top: 20px;
        }
        .signature-row {
            display: flex;
            gap: 20px;
            margin-bottom: 15px;
        }
        .signature-field {
            flex: 2;
        }
        .date-field {
            flex: 1;
        }
    </style>
</head>
<body>
    <div class="certificate">
        <div class="header">
            <div class="main-title">Learning Continuing Education</div>
            <div class="provider-info">
                <div>Organization Provider</div>
                <div>👥</div>
            </div>
        </div>

        <div class="section">
            <div class="section-title">Participant Information</div>
            <div class="field-row">
                <div class="field">
                    <label class="field-label">Participant Name</label>
                    <div class="field-value">${studentName !== "Anonymous User" ? studentName : "Student Name"}</div>
                </div>
                                 <div class="field">
                     <label class="field-label">Participant BACB Certification Number</label>
                     <div class="field-value">${bacbNumber}</div>
                 </div>
            </div>
        </div>

        <div class="section">
            <div class="section-title">Event Information</div>
            <div class="single-field">
                <label class="field-label">Event Name</label>
                <div class="field-value">${course.title}</div>
            </div>
            <div class="field-row">
                <div class="field">
                    <label class="field-label">Event Date</label>
                    <div class="field-value">${new Date().toLocaleDateString()}</div>
                </div>
                <div class="field">
                    <label class="field-label">Event Modality</label>
                    <div class="field-value">${course.contentType}</div>
                </div>
                <div class="field">
                    <label class="field-label">Duration</label>
                    <div class="field-value">Self-paced</div>
                </div>
            </div>
                         <div class="field-row">
                 <div class="field">
                     <label class="field-label">Total Number of CEUs</label>
                     <div class="field-value">${course.totalCEUs || "1.0"}</div>
                 </div>
                 <div class="field">
                     <label class="field-label">Number of CEUs in Ethics</label>
                     <div class="field-value">${course.ethicsCEUs || "0.0"}</div>
                 </div>
                 <div class="field">
                     <label class="field-label">Number of CEUs in Supervision</label>
                     <div class="field-value">${course.supervisionCEUs || "0.0"}</div>
                 </div>
             </div>
        </div>

                 <div class="section">
             <div class="section-title">ACE Coordinator Information</div>
             <div class="single-field">
                 <label class="field-label">ACE Coordinator Name</label>
                 <div class="field-value">${course.coordinatorName || "ArkABA Coordinator"}</div>
             </div>
         </div>

        <div class="section">
            <div class="section-title">ACE Provider Information</div>
            <div class="field-row">
                <div class="field">
                    <label class="field-label">ACE Provider Name</label>
                    <div class="field-value">Arkansas Association of Behavior Analysis</div>
                </div>
                <div class="field">
                    <label class="field-label">ACE Provider Number</label>
                    <div class="field-value">TBD</div>
                </div>
                                 <div class="field">
                     <label class="field-label">Instructor Name (if applicable)</label>
                     <div class="field-value">${course.instructorName || "Course Instructor"}</div>
                 </div>
            </div>
            <div class="signature-section">
                <div class="signature-row">
                    <div class="signature-field">
                        <label class="field-label">ACE Provider Signature</label>
                        <div class="field-value">_________________________</div>
                    </div>
                    <div class="date-field">
                        <label class="field-label">Date</label>
                        <div class="field-value">${new Date().toLocaleDateString()}</div>
                    </div>
                </div>
            </div>
        </div>

        <div style="margin-top: 30px; text-align: center; font-size: 14px; color: #666;">
            <strong>Quiz Score: ${score}/${course.quiz.length} (${Math.round((score / course.quiz.length) * 100)}%)</strong><br>
            <span style="color: ${Math.round((score / course.quiz.length) * 100) >= 70 ? '#27ae60' : '#e74c3c'}">
                ${Math.round((score / course.quiz.length) * 100) >= 70 ? '✅ PASSED' : '❌ FAILED'}
            </span>
        </div>
    </div>
</body>
</html>`;
        
        await fs.writeFile(filePath, htmlContent, 'utf8');
        certificateUrl = `/certificates/${fileName}`;
      } catch (certError) {
        console.error("Error generating certificate:", certError);
        // Continue without certificate if generation fails
        certificateUrl = null;
      }
    }

    const response = await QuizResponse.create({
      userId,
      studentName,
      courseId,
      courseTitle: course.title,
      score,
      total: course.quiz.length,
      passed,
      certificateUrl,
    });

    return NextResponse.json({
      message: "Quiz submitted",
      score,
      passed,
      certificateUrl,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
