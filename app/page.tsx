'use client'

import { useState, useMemo } from 'react'

export default function Home() {
  const [question, setQuestion] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus('idle')

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          name: name || 'Anonymous',
          email: email || '',
        }),
      })

      if (response.ok) {
        setSubmitStatus('success')
        setQuestion('')
        setName('')
        setEmail('')
      } else {
        setSubmitStatus('error')
      }
    } catch (error) {
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Example questions for background decoration
  const exampleQuestions = useMemo(() => [
    "Favorite food?",
    "Do you hate Palestinians?",
    "Netanyahu?",
    "Dating Scene in 60s Tel Aviv?",
    "Yom Kippur War?",
    "October 7th?",
    "Do you feel Iraqi?",
    "Best backgammon move?",
    "Favorite singer?"
  ], [])

  // Generate random positions once on mount (using useMemo)
  // Avoids center area and prevents overlapping with better spacing
  const questionPositions = useMemo(() => {
    const positions: Array<{ top: number; left: number; opacity: number; fontSize: number }> = []
    const MIN_DISTANCE = 18 // Increased minimum distance between questions in percentage
    
    // Helper function to check if a position is too close to existing positions
    const isTooClose = (top: number, left: number, existingPositions: typeof positions) => {
      for (const pos of existingPositions) {
        const distance = Math.sqrt(
          Math.pow(top - pos.top, 2) + Math.pow(left - pos.left, 2)
        )
        if (distance < MIN_DISTANCE) {
          return true
        }
      }
      return false
    }
    
    // Helper function to check if position is in center area (relaxed - allow some overlap)
    const isInCenterArea = (left: number, top: number) => {
      // Only avoid deep center area (30% to 70% from left, 20% to 80% from top)
      // Allow questions to cross into middle somewhat
      return left >= 30 && left <= 70 && top >= 20 && top <= 80
    }
    
    // Create zones for better distribution - keep well within viewport bounds
    // Left zones: 4 zones (top-left, mid-top-left, mid-bottom-left, bottom-left)
    // Right zones: 4 zones (top-right, mid-top-right, mid-bottom-right, bottom-right)
    // Note: Right side max is 90% to account for text width extending to the right
    const zones = [
      // Left side zones - keep within 3-25% from left edge (can go into middle)
      { leftRange: [3, 25], topRange: [8, 18] }, // Top-left
      { leftRange: [3, 25], topRange: [22, 42] }, // Mid-top-left
      { leftRange: [3, 25], topRange: [58, 78] }, // Mid-bottom-left
      { leftRange: [3, 25], topRange: [82, 92] }, // Bottom-left
      // Right side zones - keep within 70-90% from left edge (max 90% to prevent overflow)
      { leftRange: [70, 90], topRange: [8, 18] }, // Top-right
      { leftRange: [70, 90], topRange: [22, 42] }, // Mid-top-right
      { leftRange: [70, 90], topRange: [58, 78] }, // Mid-bottom-right
      { leftRange: [70, 90], topRange: [82, 92] }, // Bottom-right
    ]
    
    // Shuffle zones to distribute questions evenly
    const shuffledZones = [...zones].sort(() => Math.random() - 0.5)
    
    for (let index = 0; index < exampleQuestions.length; index++) {
      const seed = index * 137.5
      let attempts = 0
      let top: number = 10, left: number = 5 // Initialize with default values
      let validPosition = false
      
      // Try to find a valid position (max 200 attempts per question)
      while (!validPosition && attempts < 200) {
        // Use zones for better distribution
        const zoneIndex = index % zones.length
        const zone = shuffledZones[zoneIndex]
        
        // Get random position within the zone
        const leftRange = zone.leftRange[1] - zone.leftRange[0]
        const topRange = zone.topRange[1] - zone.topRange[0]
        
        left = zone.leftRange[0] + ((seed * 37 + attempts * 13) % leftRange)
        top = zone.topRange[0] + ((seed * 73 + attempts * 17) % topRange)
        
        // Add small randomness within the zone (reduced to prevent overflow)
        left += ((seed * 7 + attempts * 11) % 3) - 1 // -1 to +1
        top += ((seed * 13 + attempts * 19) % 3) - 1 // -1 to +1
        
        // Strictly clamp to safe viewport ranges (right side max 90% to prevent text overflow)
        left = Math.max(3, Math.min(90, left))
        top = Math.max(8, Math.min(92, top))
        
        // Check if position is valid
        if (!isInCenterArea(left, top) && !isTooClose(top, left, positions)) {
          validPosition = true
        }
        
        attempts++
      }
      
      // If we couldn't find a perfect spot, try a simpler approach
      if (!validPosition) {
        // Fallback: place on edges with more spacing, strictly within bounds
        const side = index % 2
        if (side === 0) {
          left = Math.max(3, Math.min(25, 5 + (index * 7) % 20)) // Left side, can go into middle
        } else {
          left = Math.max(70, Math.min(90, 72 + (index * 7) % 18)) // Right side, max 90% to prevent overflow
        }
        // Distribute vertically, can go into middle somewhat
        const verticalPos = 10 + (index * 11) % 80
        top = Math.max(8, Math.min(92, verticalPos))
      }
      
      // Final safety clamp to ensure absolutely within bounds (right max 90%)
      left = Math.max(3, Math.min(90, left))
      top = Math.max(8, Math.min(92, top))
      
      const opacity = 0.8 + ((seed * 7) % 20) / 100 // 0.15 to 0.35 opacity
      const fontSize = 2 + ((seed * 11) % 80) / 100 // 1.2rem to 2rem
      
      positions.push({ top, left, opacity, fontSize })
    }
    
    return positions
  }, [exampleQuestions])

  return (
    <main className="min-h-screen px-4 pt-8 md:pt-12 pb-16 md:pb-24 relative overflow-hidden">
      {/* Background decorative questions - hidden on mobile */}
      <div className="hidden md:block fixed inset-0 pointer-events-none z-0">
        {exampleQuestions.map((question, index) => {
          const pos = questionPositions[index]
          
          return (
            <div
              key={index}
              className="absolute text-stone-400 italic whitespace-nowrap"
              style={{
                top: `${pos.top}%`,
                left: `${pos.left}%`,
                opacity: pos.opacity,
                fontSize: `${pos.fontSize}rem`,
                fontFamily: "'Crimson Text', serif",
              }}
            >
              {question}
            </div>
          )
        })}
      </div>

      <div className="max-w-4xl mx-auto relative z-10">

        {/* Header */}
        <div className="text-center mb-16">
        
          <div className="max-w-3xl mx-auto space-y-6 text-lg md:text-xl leading-relaxed text-stone-700">
            <p className="italic text-stone-600 text-center"></p>
            <p className="text-balance">
              My Safta (grandma) was born in Jerusalem in 1939, and has lived in Israel her whole life. 
              This project is for a piece in Leviathan Jewish Journal which seeks to tell the story of her
              life, and her experiences living through the entirety of the history of the modern state of Israel.
            </p>
            
            <p className="text-balance">
              My Safta, who has been given the nickname Ahuva since she was a little girl, which directly translates
              to "beloved" has an Iraqi and Egyptian background, but was born in Jerusalem. She moved to the Tel Aviv
              area when she was a around 10, and has lived there ever since. My Safta raised my mother and her four 
              siblings on her own in the middle of a war torn country. This piece is very personal to me, and I 
              hope many of you will take the opportunity to submit questions to such an amazing woman who has lived so
              much life.
            </p>
            
            <p className="text-balance text-stone-600">
              Questions do not have to be relevant to history or politics. They can be serious or playful, 
              about food or family, about what she remembers from childhood or what she thinks about today. 
              What are you curious about of a common person who has lived her whole life in a place you 
              hear so much about on the news? Bonus points if you ask her about backgammon.
            </p>
            <p>- Noam Vardi, Production Manager, Leviathan Jewish Journal</p>

          </div>
        </div>
        {/* Form */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow-lg border border-stone-200/50 p-8 md:p-12 relative">
            {/* Decorative corner elements */}
            <div className="absolute top-4 left-4 text-stone-200 text-2xl">❀</div>
            <div className="absolute top-4 right-4 text-stone-200 text-2xl">❀</div>
            <div className="absolute bottom-4 left-4 text-stone-200 text-2xl">❀</div>
            <div className="absolute bottom-4 right-4 text-stone-200 text-2xl">❀</div>
            
            <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
              <div>
                <label htmlFor="question" className="block text-base font-semibold text-stone-800 mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Your Question
                </label>
                <textarea
                  id="question"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  required
                  rows={8}
                  className="w-full px-5 py-4 border-2 border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 resize-none transition-all bg-stone-50/50 text-stone-900 placeholder-stone-400"
                  placeholder="Your question(s) to Safta Ahuva"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-stone-700 mb-2">
                    Your Name <span className="text-stone-400 italic">(optional)</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all bg-stone-50/50 text-stone-900 placeholder-stone-400"
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-stone-700 mb-2">
                    Your Email <span className="text-stone-400 italic">(optional)</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all bg-stone-50/50 text-stone-900 placeholder-stone-400"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !question.trim()}
                className="w-full bg-stone-900 text-amber-50 py-4 px-8 rounded-lg font-semibold hover:bg-stone-800 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed text-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Question'}
              </button>

              {submitStatus === 'success' && (
                <div className="p-5 bg-green-50/80 border-2 border-green-200 rounded-lg text-green-800 text-center backdrop-blur-sm">
                  <div className="font-semibold mb-1">Thank you!</div>
                  <div className="text-sm">Your question has been submitted and will be considered for the article.</div>
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="p-5 bg-red-50/80 border-2 border-red-200 rounded-lg text-red-800 text-center backdrop-blur-sm">
                  <div className="font-semibold mb-1">Something went wrong</div>
                  <div className="text-sm">Please try again. If the problem persists, please contact me directly at nvardi@ucsc.edu</div>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 space-y-2">
          <div className="w-24 h-px bg-stone-300 mx-auto mb-4"></div>
          <p className="text-sm text-stone-500 italic">
            For an article in <em>Leviathan Jewish Journal</em>
          </p>
          <p className="text-xs text-stone-400 mt-4">
            asksafta.org - reach out to nvardi@ucsc.edu with questions
          </p>
        </div>
      </div>
    </main>
  )
}
