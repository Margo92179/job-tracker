import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

export async function GET() {
  const models = await genAI.listModels()
  const names = []
  for await (const model of models) {
    names.push(model.name)
  }
  return Response.json({ models: names })
}
