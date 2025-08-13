'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react'

export default function FAQPage() {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null)

  const faqs = [
    {
      category: 'Orders & Pricing',
      questions: [
        {
          question: 'What are the minimum order quantities (MOQ)?',
          answer: 'MOQ varies by product type: Garments - 25-50 pieces, Fabrics - 50-100 meters, Handloom items - 10-25 pieces. Custom orders may have different MOQs based on specifications.'
        },
        {
          question: 'How do I get a price quote?',
          answer: 'You can request a quote by filling out our contact form, emailing us directly at info@yourcompany.com, or calling +91-XXXXXXXXXX. Please include product specifications, quantities, and delivery requirements.'
        },
        {
          question: 'Do you offer volume discounts?',
          answer: 'Yes, we offer attractive volume discounts for large orders. The discount percentage increases with order size. Government subsidy benefits also provide additional cost savings.'
        },
        {
          question: 'What payment methods do you accept?',
          answer: 'We accept bank transfers (SWIFT), Letters of Credit (L/C), and secure online payments. Standard terms are 30% advance payment and 70% against shipping documents.'
        }
      ]
    },
    {
      category: 'Product Quality & Certification',
      questions: [
        {
          question: 'Are your products certified for international markets?',
          answer: 'Yes, all our products are certified by government-approved testing laboratories and comply with international quality standards including ISO certifications.'
        },
        {
          question: 'Do you provide product samples?',
          answer: 'Yes, we provide samples for quality evaluation. Sample charges may apply but are adjustable against confirmed orders. Sample preparation takes 3-5 business days.'
        },
        {
          question: 'What quality control measures do you have?',
          answer: 'We have rigorous quality control at every stage - raw material inspection, production monitoring, and final quality checks. All processes are government-certified.'
        },
        {
          question: 'Can you customize products according to our specifications?',
          answer: 'Absolutely! We specialize in custom manufacturing according to your color, design, size, and quality specifications. Custom development typically takes 2-3 weeks.'
        }
      ]
    },
    {
      category: 'Shipping & Delivery',
      questions: [
        {
          question: 'How long does shipping take?',
          answer: 'Standard shipping: 15-30 days depending on destination. Express shipping: 7-15 days available for urgent orders. Production time is additional (7-21 days based on order size).'
        },
        {
          question: 'Which countries do you ship to?',
          answer: 'We ship to over 50 countries worldwide including USA, Canada, UK, EU countries, Australia, Middle East, and Southeast Asia. Contact us for specific country availability.'
        },
        {
          question: 'How do you handle packaging for international shipping?',
          answer: 'We use export-quality packaging with moisture protection, proper labeling, and documentation. Delicate items receive special cushioning and handling.'
        },
        {
          question: 'Can you arrange door-to-door delivery?',
          answer: 'Yes, we can arrange complete door-to-door delivery including customs clearance through our logistics partners. Additional charges apply based on destination.'
        }
      ]
    },
    {
      category: 'Government Subsidies & Benefits',
      questions: [
        {
          question: 'How do government subsidies benefit customers?',
          answer: 'Government subsidies reduce our production costs by 20-30%, which we pass on to customers through competitive pricing while maintaining premium quality standards.'
        },
        {
          question: 'Are subsidy benefits guaranteed?',
          answer: 'Yes, our government registration and compliance ensure consistent access to subsidy benefits. These savings are reflected in our pricing structure.'
        },
        {
          question: 'What government certifications do you have?',
          answer: 'We hold Export-Import License (IEC), Government of India Export Certification, UP Handloom & Textile Board Registration, and ISO Quality Management Certification.'
        }
      ]
    },
    {
      category: 'Business Partnership',
      questions: [
        {
          question: 'Do you work with distributors and retailers?',
          answer: 'Yes, we welcome partnerships with distributors, retailers, and importers. We offer exclusive territory rights and marketing support for serious partners.'
        },
        {
          question: 'Can you manufacture products under our brand label?',
          answer: 'Yes, we provide private label manufacturing services. We can produce products with your brand labels, tags, and packaging specifications.'
        },
        {
          question: 'Do you attend international trade shows?',
          answer: 'Yes, we participate in major textile trade shows globally. Contact us to schedule meetings at upcoming exhibitions or visit our display.'
        },
        {
          question: 'What support do you provide to new customers?',
          answer: 'We provide comprehensive support including product consultation, sample development, market insights, and dedicated customer service throughout the business relationship.'
        }
      ]
    }
  ]

  const toggleFAQ = (index: number) => {
    setOpenFAQ(openFAQ === index ? null : index)
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-700 text-white section-padding">
        <div className="container-max">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 font-serif">
              Frequently Asked Questions
            </h1>
            <div className="w-20 h-1 bg-heritage-gold rounded-full mx-auto mb-6"></div>
            <p className="text-xl text-primary-100 leading-relaxed">
              Find answers to common questions about our products, services, and business processes
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="section-padding bg-white">
        <div className="container-max max-w-4xl mx-auto">
          {faqs.map((category, categoryIndex) => (
            <div key={categoryIndex} className="mb-12">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 font-serif">
                  {category.category}
                </h2>
                <div className="w-16 h-1 heritage-gradient rounded-full"></div>
              </div>

              <div className="space-y-4">
                {category.questions.map((faq, questionIndex) => {
                  const globalIndex = categoryIndex * 100 + questionIndex
                  const isOpen = openFAQ === globalIndex
                  
                  return (
                    <div key={questionIndex} className="border border-gray-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => toggleFAQ(globalIndex)}
                        className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                      >
                        <span className="font-semibold text-gray-900 pr-4">
                          {faq.question}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-primary-600 flex-shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-primary-600 flex-shrink-0" />
                        )}
                      </button>
                      
                      {isOpen && (
                        <div className="px-6 pb-4">
                          <div className="pt-2 border-t border-gray-100">
                            <p className="text-gray-700 leading-relaxed">
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Still Have Questions */}
      <section className="section-padding bg-gray-50">
        <div className="container-max">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-16 h-16 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-6">
              <HelpCircle className="w-8 h-8 text-white" />
            </div>
            
            <h2 className="text-3xl font-bold text-gray-900 mb-4 font-serif">
              Still Have Questions?
            </h2>
            
            <p className="text-lg text-gray-600 mb-8">
              Can't find the answer you're looking for? Our team is here to help you 
              with any questions about our products or services.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="/contact" 
                className="btn-primary inline-flex items-center justify-center"
              >
                Contact Us
              </a>
              <a 
                href="mailto:info@yourcompany.com" 
                className="btn-secondary inline-flex items-center justify-center"
              >
                Email Us Directly
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info Summary */}
      <section className="section-padding bg-white border-t border-gray-200">
        <div className="container-max">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="w-12 h-12 heritage-gradient rounded-lg flex items-center justify-center mx-auto mb-4">
                <HelpCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Live Support</h3>
              <p className="text-gray-600 text-sm">
                Monday - Friday: 9 AM - 6 PM IST<br />
                Saturday: 9 AM - 4 PM IST
              </p>
            </div>
            
            <div>
              <div className="w-12 h-12 heritage-gradient rounded-lg flex items-center justify-center mx-auto mb-4">
                <HelpCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Email Response</h3>
              <p className="text-gray-600 text-sm">
                Guaranteed response within 24 hours<br />
                info@yourcompany.com
              </p>
            </div>
            
            <div>
              <div className="w-12 h-12 heritage-gradient rounded-lg flex items-center justify-center mx-auto mb-4">
                <HelpCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Phone Support</h3>
              <p className="text-gray-600 text-sm">
                Direct line for urgent inquiries<br />
                +91-XXXXXXXXXX
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
