import { GEMINI_API_KEY } from '$app/env/private'
import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from '@google/generative-ai'
import { json } from '@sveltejs/kit'
import { z } from 'zod'
import type { RequestHandler } from './$types'
import { getPublicPB } from '$lib/server/pb'
import { Collections } from '$types/pocketbase-types'

const chatSchema = z.object({
  message: z.string(),
  history: z.array(z.any()).optional(),
  sessionId: z.string(),
})

const cosineSimilarity = (vecA: number[], vecB: number[]) => {
  const dotProduct = vecA.reduce((acc, val, idx) => acc + val * vecB[idx], 0)
  const magA = Math.sqrt(vecA.reduce((acc, val) => acc + val * val, 0))
  const magB = Math.sqrt(vecB.reduce((acc, val) => acc + val * val, 0))
  return dotProduct / (magA * magB)
}

export const POST: RequestHandler = async ({ request }) => {
  try {
    const body = await request.json()
    const parsed = chatSchema.safeParse(body)
    if (!parsed.success) {
      return json({ error: 'Invalid request payload' }, { status: 400 })
    }

    const { message, history, sessionId } = parsed.data
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '')
    const pb = getPublicPB()
    const cleanMsg = message.trim().toLowerCase()

    const exactMatch = await pb
      .collection(Collections.ChatCache)
      .getFirstListItem(`question = "${cleanMsg}"`)
      .catch(() => null)

    if (exactMatch) {
      return json({
        text: exactMatch.answer,
        cacheId: exactMatch.id,
        isSemantic: false,
      })
    }

    const embedVecModel = genAI.getGenerativeModel({
      model: 'text-embedding-004',
    })
    const embedVecUser = await embedVecModel.embedContent(cleanMsg)
    const currentVector = embedVecUser.embedding.values

    let validHistory = history || []
    if (validHistory.length > 0 && validHistory[0].role === 'model') {
      validHistory = validHistory.slice(1)
    }

    const cachedEntries = await pb.collection(Collections.ChatCache).getFullList()
    let bestMatch = null
    let highestScore = 0
    for (const entry of cachedEntries) {
      if (!entry.embedding) continue
      const score = cosineSimilarity(currentVector, entry.embedding as number[])
      if (score > highestScore) {
        highestScore = score
        bestMatch = entry
      }
    }

    if (highestScore > 0.9) {
      return json({
        text: bestMatch?.answer,
        cacheId: bestMatch?.id,
        isSemantic: true,
      })
    }

    const projects = await pb.collection(Collections.Projects).getFullList({
      fields: 'title,category,status,addressLine1,city,district,state,pincode,description',
    })

    const projectContext = projects
      .map(
        (p) =>
          `- ${p.title}: A ${p.category} project located at ${
            p.addressLine1
          }, ${p.city} ${p.district} ${p.state} ${p.pincode ?? ''}.${p.description}`
      )
      .join('\n')

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash-lite',
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
        },
      ],
      systemInstruction: `
        You are the Aspada Assistant. You represent Aspada Developers in Shivamogga.
        Use the following live project data to answer user queries:
        ${projectContext}

        Guidelines:
        - If a user asks about a project not listed above, say we are constantly expanding and ask for their contact info.
        - Be concise, professional, and luxury-oriented.
        - Always mention that site visits are available upon request.
      `,
    })

    const chat = model.startChat({ history: validHistory || [] })
    const result = await chat.sendMessage(message)
    const aiResponse = result.response.text()

    const newCache = await pb.collection(Collections.ChatCache).create({
      question: cleanMsg,
      answer: aiResponse,
      embedding: embedVecUser.embedding.values,
      isSemantic: false,
    })

    pb.collection(Collections.ChatLogs)
      .create({
        session_id: sessionId,
        role: 'user',
        content: message,
      })
      .then(() => {
        pb.collection('chat_logs').create({
          session_id: sessionId,
          role: 'model',
          content: aiResponse,
        })
      })
      .catch(() => null)

    const phoneMatch = message.match(/[6-9]\d{9}/)
    if (phoneMatch) {
      pb.collection('leads')
        .create({
          contactNo: phoneMatch[0],
          status: 'New',
          interest: `Inquiry during session ${sessionId}`,
        })
        .catch(() => null)
    }

    return json({ text: aiResponse, cacheId: newCache.id, isSemantic: false })
  } catch (err) {
    console.error('Chat error:', err)
    return json({ error: 'Failed to process chat request' }, { status: 500 })
  }
}
