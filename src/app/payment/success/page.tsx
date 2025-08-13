'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, Download, Mail, Phone, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const PaymentSuccessContent = () => {
  const searchParams = useSearchParams();
  const [transactionId, setTransactionId] = useState('');

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      setTransactionId(ref);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-secondary-50 py-12">
      <div className="container-max">
        <div className="max-w-4xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-accent-green rounded-full mb-6 mx-auto shadow-sharp">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-secondary-900 mb-4">
              Order Request Submitted!
            </h1>
            <p className="text-xl text-secondary-600 max-w-2xl mx-auto">
              Thank you for your business inquiry. We have received your bulk order request and our sales team will contact you within 24 hours.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Transaction Details */}
            <div className="card-sharp bg-white p-8">
              <h2 className="text-2xl font-bold text-secondary-900 mb-6 flex items-center">
                <div className="w-8 h-8 bg-primary-600 flex items-center justify-center mr-3 shadow-sharp">
                  <span className="text-white text-sm font-bold">✓</span>
                </div>
                Inquiry Details
              </h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-secondary-200">
                  <span className="text-secondary-600">Inquiry ID:</span>
                  <span className="font-bold text-secondary-900">{transactionId || 'Loading...'}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-secondary-200">
                  <span className="text-secondary-600">Date:</span>
                  <span className="font-bold text-secondary-900">{new Date().toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-secondary-200">
                  <span className="text-secondary-600">Time:</span>
                  <span className="font-bold text-secondary-900">{new Date().toLocaleTimeString()}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-secondary-200">
                  <span className="text-secondary-600">Status:</span>
                  <span className="px-3 py-1 bg-accent-green text-white text-sm font-bold shadow-sharp">
                    RECEIVED
                  </span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-secondary-600">Quote Type:</span>
                  <span className="font-bold text-secondary-900">Bulk Order Request</span>
                </div>
              </div>

              <div className="mt-8 p-4 bg-accent-green/10 border border-accent-green/20">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-accent-green" />
                  <div>
                    <h4 className="font-bold text-accent-green">Quote Request Received</h4>
                    <p className="text-sm text-secondary-600">
                      Your inquiry has been forwarded to our sales team for immediate processing.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="card-sharp bg-white p-8">
              <h2 className="text-2xl font-bold text-secondary-900 mb-6 flex items-center">
                <div className="w-8 h-8 bg-accent-orange flex items-center justify-center mr-3 shadow-sharp">
                  <span className="text-white text-sm font-bold">→</span>
                </div>
                What Happens Next?
              </h2>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary-600 flex items-center justify-center text-white font-bold text-sm shadow-sharp">
                    1
                  </div>
                  <div>
                    <h3 className="font-bold text-secondary-900 mb-2">Quote Preparation</h3>
                    <p className="text-secondary-600 text-sm">
                      Our team will prepare a detailed quote with current market prices and specifications.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary-600 flex items-center justify-center text-white font-bold text-sm shadow-sharp">
                    2
                  </div>
                  <div>
                    <h3 className="font-bold text-secondary-900 mb-2">Personal Contact</h3>
                    <p className="text-secondary-600 text-sm">
                      Our sales representative will call/email you within 24 hours to discuss requirements.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary-600 flex items-center justify-center text-white font-bold text-sm shadow-sharp">
                    3
                  </div>
                  <div>
                    <h3 className="font-bold text-secondary-900 mb-2">Order Confirmation</h3>
                    <p className="text-secondary-600 text-sm">
                      Finalize pricing, quantities, shipping arrangements, and payment terms.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-accent-green flex items-center justify-center text-white font-bold text-sm shadow-sharp">
                    4
                  </div>
                  <div>
                    <h3 className="font-bold text-secondary-900 mb-2">Processing & Export</h3>
                    <p className="text-secondary-600 text-sm">
                      Order processing, quality checks, packaging, and international shipping.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="mt-12 card-sharp bg-professional-gradient p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 transform rotate-45 translate-x-16 -translate-y-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 transform rotate-45 -translate-x-12 translate-y-12"></div>
            
            <div className="relative z-10">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-4">Need Immediate Assistance?</h2>
                <p className="text-blue-100 text-lg">
                  Our sales team is ready to help you with bulk orders and export requirements.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 flex items-center justify-center mx-auto mb-4 shadow-sharp">
                    <Mail className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold mb-2">Email Support</h3>
                  <p className="text-blue-100 text-sm mb-2">kaashirathenterprises@gmail.com</p>
                  <p className="text-blue-200 text-xs">Response within 24 hours</p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 flex items-center justify-center mx-auto mb-4 shadow-sharp">
                    <Phone className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold mb-2">Phone Support</h3>
                  <p className="text-blue-100 text-sm mb-2">+91-9811130661</p>
                  <p className="text-blue-200 text-xs">Mon-Fri, 9 AM - 6 PM IST</p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 flex items-center justify-center mx-auto mb-4 shadow-sharp">
                    <Download className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold mb-2">Quote Tracking</h3>
                  <p className="text-blue-100 text-sm mb-2">Track your quote status</p>
                  <p className="text-blue-200 text-xs">Real-time updates</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-12 text-center space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => window.print()}
                className="btn-secondary inline-flex items-center space-x-2 shadow-sharp hover:shadow-sharp-lg transform hover:scale-105"
              >
                <Download className="w-5 h-5" />
                <span>Print Inquiry Details</span>
              </button>
              
              <Link 
                href="/products"
                className="btn-primary inline-flex items-center space-x-2 shadow-sharp hover:shadow-sharp-lg transform hover:scale-105"
              >
                <span>Continue Shopping</span>
              </Link>
            </div>

            <Link 
              href="/"
              className="inline-flex items-center space-x-2 text-secondary-600 hover:text-primary-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

const PaymentSuccess = () => {
  return (
    <Suspense fallback={<div className="min-h-screen bg-secondary-50 flex items-center justify-center"><div className="text-primary-600">Loading...</div></div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
};

export default PaymentSuccess;
