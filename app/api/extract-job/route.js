import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

export async function POST(request) {
  const { description } = await request.json()

  if (!description) {
    return Response.json({ error: "No description provided" }, { status: 400 })
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

    const prompt = `Extract the job title and company name from this job description.
    Respond with only a JSON object like this: {"title": "...", "company": "..."}
    If you can't find one of them, use an empty string.
    Do not include any markdown, backticks, or extra text. Just raw JSON.
    
    Job description:
    ${description}`

    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()

    console.log("Gemini raw response:", text)

    // Strip markdown backticks if Gemini adds them anyway
    const cleaned = text.replace(/```json|```/g, "").trim()
    const parsed = JSON.parse(cleaned)

    return Response.json(parsed)

  } catch (err) {
    console.error("Gemini error:", err)
    return Response.json({ error: err.message }, { status: 500 })
  }
}