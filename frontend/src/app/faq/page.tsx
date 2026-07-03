'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const faqs = [
  {
    question: "How does Roomly work?",
    answer: "Roomly helps you find compatible roommates by matching your lifestyle preferences, budget, and location with other users. Simply create an account, complete your preferences, and browse through compatible matches. When you find someone you'd like to live with, send a connect request!"
  },
  {
    question: "Is Roomly free to use?",
    answer: "Yes, Roomly is completely free to use for basic features including profile creation, matching, and messaging. We may introduce premium features in the future, but the core experience will always remain free."
  },
  {
    question: "How does the matching algorithm work?",
    answer: "Our compatibility algorithm considers four main factors: Location (25 points), Budget (20 points), Habits (35 points), and Cleanliness (20 points). We analyze your preferences in these areas to calculate a compatibility score from 0-100, helping you find the most suitable roommates."
  },
  {
    question: "What information do I need to provide?",
    answer: "To get started, you need to provide your name, email address, and create a password. To find matches, you'll also need to complete your preferences including your desired location, budget range, room type, and lifestyle habits like smoking, drinking, sleep schedule, and cleanliness level."
  },
  {
    question: "Can I block or report other users?",
    answer: "Yes! You can block any user from appearing in your search results. Blocked users cannot send you connection requests or messages. You can also report users for inappropriate behavior, and our team will review the report."
  },
  {
    question: "Is my personal information safe?",
    answer: "We take your privacy seriously. Your profile is only visible to other users looking for roommates. We use industry-standard security measures to protect your data. We never sell your personal information to third parties."
  },
  {
    question: "What if a match doesn't work out?",
    answer: "Roomly helps you find compatible roommates, but we can't guarantee that every match will work out perfectly. We recommend meeting in person (in a safe public place) before making any rental decisions. If things don't work out, you can always block the user and continue searching."
  },
  {
    question: "Can I use Roomly if I'm a property owner?",
    answer: "Roomly is designed for individuals looking for roommates, not for property listings. If you have a room available and are looking for a roommate yourself, you're welcome to use the platform to find compatible matches."
  },
  {
    question: "How do I delete my account?",
    answer: "You can delete your account from your profile settings. This will permanently remove all your information from our platform. Make sure to resolve any ongoing conversations before deleting."
  },
  {
    question: "What should I do if someone harasses me?",
    answer: "Your safety is our priority. If someone harasses you, immediately block them and report their behavior. Our team reviews all reports and may ban users who violate our community guidelines."
  }
]

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
        <p className="text-xl text-gray-600 mb-8">Everything you need to know about Roomly</p>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardHeader
                onClick={() => toggle(index)}
                className="cursor-pointer"
              >
                <CardTitle className="text-lg flex items-center justify-between">
                  {faq.question}
                  <span className="text-blue-600 text-2xl font-light">
                    {openIndex === index ? '−' : '+'}
                  </span>
                </CardTitle>
              </CardHeader>
              {openIndex === index && (
                <CardContent>
                  <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        <div className="mt-12 p-6 bg-blue-50 rounded-lg">
          <h3 className="text-xl font-semibold mb-2">Still have questions?</h3>
          <p className="text-gray-700 mb-4">
            Can't find the answer you're looking for? Please reach out to our support team.
          </p>
          <p className="text-blue-600 font-medium">support@roomly.com</p>
        </div>
      </div>
    </div>
  )
}
