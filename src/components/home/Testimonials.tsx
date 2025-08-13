'use client';

import { Quote, Star } from 'lucide-react'

const Testimonials = () => {
  const testimonials = [
    {
      id: 1,
      name: 'Sarah Johnson',
      company: 'Global Fashion Ltd.',
      country: 'United Kingdom',
      rating: 5,
      text: 'Outstanding quality textiles with competitive pricing. The government subsidy benefits really make a difference. Our customers love the authentic Indian craftsmanship.',
      avatar: 'SJ'
    },
    {
      id: 2,
      name: 'Marco Rodriguez',
      company: 'European Textiles Inc.',
      country: 'Spain',
      rating: 5,
      text: 'Reliable shipping and excellent customer service. The handloom products are exceptional quality. We have been ordering regularly for 2 years now.',
      avatar: 'MR'
    },
    {
      id: 3,
      name: 'Akiko Tanaka',
      company: 'Tokyo Fashion House',
      country: 'Japan',
      rating: 5,
      text: 'Beautiful Banarasi sarees and traditional fabrics. The authenticity and craftsmanship exceeded our expectations. Highly recommend for premium exports.',
      avatar: 'AT'
    }
  ]

  return (
    <section className="section-padding bg-white">
      <div className="container-max">
        <div className="text-center mb-16">
          <div className="inline-block mb-6">
            <div className="w-12 h-1 bg-professional-gradient mx-auto mb-4"></div>
            <h2 className="text-4xl lg:text-5xl font-bold text-secondary-900 mb-4">
              What Our Customers Say
            </h2>
            <div className="w-24 h-1 bg-professional-gradient mx-auto"></div>
          </div>
          <p className="text-xl text-secondary-600 max-w-3xl mx-auto leading-relaxed">
            Trusted by businesses worldwide for our quality products and reliable service
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="group card-sharp bg-secondary-50 p-8 relative hover:shadow-sharp-lg transition-all duration-300 transform hover:-translate-y-2 border-l-4 border-primary-600">
              {/* Quote icon */}
              <div className="absolute -top-4 left-8">
                <div className="w-10 h-10 bg-accent-orange flex items-center justify-center shadow-sharp">
                  <Quote className="w-5 h-5 text-white" />
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-1 mb-6 pt-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-accent-gold text-accent-gold" />
                ))}
              </div>

              {/* Testimonial text */}
              <p className="text-secondary-700 leading-relaxed mb-8 text-lg italic">
                "{testimonial.text}"
              </p>

              {/* Customer info */}
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-professional-gradient flex items-center justify-center shadow-sharp">
                  <span className="text-white font-bold text-lg">{testimonial.avatar}</span>
                </div>
                <div>
                  <h4 className="font-bold text-secondary-900 text-lg">{testimonial.name}</h4>
                  <p className="text-primary-600 font-medium">{testimonial.company}</p>
                  <p className="text-secondary-500 text-sm">{testimonial.country}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Call to action */}
        <div className="mt-16 text-center">
          <div className="card-sharp bg-professional-gradient p-12 max-w-4xl mx-auto text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 transform rotate-45 translate-x-16 -translate-y-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 transform rotate-45 -translate-x-12 translate-y-12"></div>
            
            <div className="relative z-10">
              <h3 className="text-3xl lg:text-4xl font-bold text-white mb-6">
                Ready to Start Your Order?
              </h3>
              <p className="text-blue-100 mb-10 text-xl max-w-2xl mx-auto">
                Join our satisfied customers worldwide. Get a custom quote for your textile needs today.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <a href="/contact" className="btn-secondary shadow-sharp hover:shadow-sharp-lg transform hover:scale-105">
                  Get Quote Now
                </a>
                <a href="/products" className="px-8 py-4 border-2 border-white text-white font-bold hover:bg-white hover:text-primary-600 transition-all duration-300 shadow-sharp hover:shadow-sharp-lg transform hover:scale-105">
                  Browse Products
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Testimonials
