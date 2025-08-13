'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Minimize2, Maximize2, X, MessageCircle, Sparkles, Zap, FileText, Users, BarChart } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date | string
  metadata?: {
    actions?: string[]
    confidence?: number
  }
}

interface ChatAgentProps {
  userType?: 'client' | 'admin'
  onActionClick?: (action: string, data?: any) => void
}

export default function ChatAgent({ userType = 'client', onActionClick }: ChatAgentProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [suggestedActions, setSuggestedActions] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Initialize chat with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: 'welcome',
        role: 'assistant',
        content: userType === 'admin' 
          ? "👋 Hi! I'm your admin assistant. I can help you upload products, generate Excel templates, track customer requests, analyze data, and guide you through any website operations. What would you like to do today?"
          : "👋 Welcome to Kaashirath Enterprises! I'm here to help you find premium textiles, spices, garments, and more. I can help you discover products, get quotes, place orders, or connect you with our team. How can I assist you today?",
        timestamp: new Date()
      }
      setMessages([welcomeMessage])
      
      setSuggestedActions(
        userType === 'admin' 
          ? ['Upload Products', 'Generate Excel Template', 'Track Customer Requests', 'View Analytics', 'Website Help']
          : ['Find Products', 'Get Quote', 'Place Order', 'Contact Sales', 'Government Subsidy Info']
      )
    }
  }, [isOpen, userType])

  const sendMessage = async (messageText?: string) => {
    const text = messageText || inputMessage.trim()
    if (!text) return

    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          userType: userType,
          sessionId: 'current_session'
        })
      })

      const data = await response.json()

      if (data.success) {
        setMessages(prev => [...prev, data.message])
        setSuggestedActions(data.suggestedActions || [])
        
        // Handle actions
        if (data.actions && onActionClick) {
          data.actions.forEach((action: string) => {
            onActionClick(action, data.data)
          })
        }
      } else {
        throw new Error(data.error || 'Failed to get response')
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}`,
        role: 'assistant',
        content: "I'm sorry, I'm having trouble connecting right now. Please try again or contact our support team directly.",
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuggestedAction = (action: string) => {
    sendMessage(action)
  }

  const getAgentIcon = () => {
    if (userType === 'admin') {
      return <Zap className="w-6 h-6 text-blue-600" />
    }
    return <Bot className="w-6 h-6 text-primary-600" />
  }

  const getAgentName = () => {
    return userType === 'admin' ? 'Admin Assistant' : 'Kaashirath AI'
  }

  if (!isOpen) {
    return (
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-lg flex items-center justify-center z-50 ${
          userType === 'admin'
            ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
            : 'bg-gradient-to-r from-primary-600 to-orange-500 hover:from-primary-700 hover:to-orange-600'
        } text-white transition-all duration-300`}
      >
        <MessageCircle className="w-8 h-8" />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 rounded-full bg-white opacity-20"
        />
      </motion.button>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`fixed bottom-6 right-6 z-50 ${
        isMinimized ? 'w-80 h-16' : 'w-96 h-[32rem]'
      } bg-white rounded-lg shadow-2xl border border-gray-200 transition-all duration-300`}
    >
      {/* Header */}
      <div className={`flex items-center justify-between p-4 ${
        userType === 'admin'
          ? 'bg-gradient-to-r from-blue-600 to-purple-600'
          : 'bg-gradient-to-r from-primary-600 to-orange-500'
      } text-white rounded-t-lg`}>
        <div className="flex items-center space-x-3">
          {getAgentIcon()}
          <div>
            <h3 className="font-semibold text-sm">{getAgentName()}</h3>
            <p className="text-xs opacity-90">
              {userType === 'admin' ? 'Admin Operations Assistant' : 'Your Business Assistant'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages */}
          <div className="flex-1 p-4 h-80 overflow-y-auto space-y-3">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start space-x-2 max-w-[80%] ${
                    message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      message.role === 'user' 
                        ? 'bg-gray-200' 
                        : userType === 'admin'
                        ? 'bg-blue-100'
                        : 'bg-primary-100'
                    }`}>
                      {message.role === 'user' ? (
                        <User className="w-4 h-4 text-gray-600" />
                      ) : (
                        getAgentIcon()
                      )}
                    </div>
                    <div className={`px-4 py-2 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-gray-100 text-gray-800'
                        : userType === 'admin'
                        ? 'bg-blue-50 text-blue-900'
                        : 'bg-primary-50 text-primary-900'
                    }`}>
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      <p className="text-xs opacity-60 mt-1">
                        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="flex items-center space-x-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    userType === 'admin' ? 'bg-blue-100' : 'bg-primary-100'
                  }`}>
                    {getAgentIcon()}
                  </div>
                  <div className={`px-4 py-2 rounded-lg ${
                    userType === 'admin' ? 'bg-blue-50' : 'bg-primary-50'
                  }`}>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Actions */}
          {suggestedActions.length > 0 && (
            <div className="px-4 py-2 border-t border-gray-100">
              <div className="flex flex-wrap gap-2">
                {suggestedActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestedAction(action)}
                    className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                      userType === 'admin'
                        ? 'border-blue-200 text-blue-600 hover:bg-blue-50'
                        : 'border-primary-200 text-primary-600 hover:bg-primary-50'
                    }`}
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-gray-100">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder={userType === 'admin' ? 'Ask about admin operations...' : 'Ask about products, quotes, orders...'}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                disabled={isLoading}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!inputMessage.trim() || isLoading}
                className={`p-2 rounded-lg transition-colors ${
                  inputMessage.trim() && !isLoading
                    ? userType === 'admin'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-primary-600 hover:bg-primary-700 text-white'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </motion.div>
  )
}
