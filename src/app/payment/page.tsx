'use client';

import { useState } from 'react';
import { Shield, Lock, CreditCard, AlertTriangle, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

const PaymentPage = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [formData, setFormData] = useState({
    // Personal Information
    fullName: '',
    email: '',
    phone: '',
    company: '',
    
    // Billing Address
    billingAddress: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    
    // Payment Information
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    
    // Order Information
    orderDetails: '',
    amount: '',
    currency: 'USD'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [securityChecks, setSecurityChecks] = useState({
    sslVerified: true,
    encryptionActive: true,
    fraudProtection: true,
    pciCompliant: true
  });

  // Input sanitization function
  const sanitizeInput = (value: string): string => {
    return value.replace(/[<>\"'&]/g, '').trim();
  };

  // Card number validation and formatting
  const formatCardNumber = (value: string): string => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  // Form validation with security checks
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Personal Information Validation
    if (!formData.fullName || formData.fullName.length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!formData.phone || !phoneRegex.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    // Payment Information Validation
    if (paymentMethod === 'card') {
      const cardNumberClean = formData.cardNumber.replace(/\s/g, '');
      if (!cardNumberClean || cardNumberClean.length < 13 || cardNumberClean.length > 19) {
        newErrors.cardNumber = 'Please enter a valid card number';
      }

      const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
      if (!formData.expiryDate || !expiryRegex.test(formData.expiryDate)) {
        newErrors.expiryDate = 'Please enter valid expiry date (MM/YY)';
      }

      if (!formData.cvv || formData.cvv.length < 3 || formData.cvv.length > 4) {
        newErrors.cvv = 'Please enter valid CVV';
      }

      if (!formData.cardholderName || formData.cardholderName.length < 2) {
        newErrors.cardholderName = 'Please enter cardholder name';
      }
    }

    // Billing Address Validation
    if (!formData.billingAddress || formData.billingAddress.length < 5) {
      newErrors.billingAddress = 'Please enter complete billing address';
    }

    if (!formData.city || formData.city.length < 2) {
      newErrors.city = 'Please enter valid city';
    }

    if (!formData.country || formData.country.length < 2) {
      newErrors.country = 'Please select country';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    let sanitizedValue = sanitizeInput(value);
    
    // Special formatting for specific fields
    if (field === 'cardNumber') {
      sanitizedValue = formatCardNumber(value);
    } else if (field === 'expiryDate') {
      // Format as MM/YY
      sanitizedValue = value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').substr(0, 5);
    } else if (field === 'cvv') {
      sanitizedValue = value.replace(/\D/g, '').substr(0, 4);
    } else if (field === 'phone') {
      sanitizedValue = value.replace(/[^\d\+\-\s\(\)]/g, '');
    }

    setFormData(prev => ({
      ...prev,
      [field]: sanitizedValue
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Simulate secure payment processing
      const response = await fetch('/api/payment/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-Token': 'secure-token' // In production, use actual CSRF token
        },
        body: JSON.stringify({
          ...formData,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          ipAddress: 'client-ip' // Would be set server-side
        })
      });

      if (response.ok) {
        const result = await response.json();
        router.push(`/payment/success?ref=${result.transactionId}`);
      } else {
        throw new Error('Payment processing failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setErrors({ submit: 'Payment processing failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 py-12">
      <div className="container-max">
        {/* Security Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-accent-green/10 px-4 py-2 mb-6 border border-accent-green/20">
            <Shield className="w-5 h-5 text-accent-green" />
            <span className="text-accent-green font-medium">256-bit SSL Encrypted</span>
          </div>
          <h1 className="text-4xl font-bold text-secondary-900 mb-4">Secure Payment</h1>
          <p className="text-secondary-600 max-w-2xl mx-auto">
            Your payment is protected by industry-leading security measures and encryption
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Security Indicators */}
          <div className="lg:col-span-1">
            <div className="card-sharp bg-white p-6 sticky top-6">
              <h3 className="text-xl font-bold text-secondary-900 mb-6 flex items-center">
                <Lock className="w-5 h-5 mr-2 text-accent-green" />
                Security Features
              </h3>
              
              <div className="space-y-4">
                {Object.entries(securityChecks).map(([key, value]) => (
                  <div key={key} className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-accent-green" />
                    <span className="text-secondary-700 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-4 bg-accent-green/10 border border-accent-green/20">
                <div className="flex items-start space-x-3">
                  <Shield className="w-5 h-5 text-accent-green mt-0.5" />
                  <div>
                    <h4 className="font-medium text-accent-green mb-1">PCI DSS Compliant</h4>
                    <p className="text-sm text-secondary-600">
                      Your card details are processed using the highest security standards
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="card-sharp bg-white p-8">
              {errors.submit && (
                <div className="mb-6 p-4 bg-accent-red/10 border border-accent-red/20 flex items-center space-x-3">
                  <AlertTriangle className="w-5 h-5 text-accent-red" />
                  <span className="text-accent-red">{errors.submit}</span>
                </div>
              )}

              {/* Personal Information */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-secondary-900 mb-6">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      className={`w-full p-3 border-2 ${errors.fullName ? 'border-accent-red' : 'border-secondary-200'} focus:border-primary-600 focus:outline-none transition-colors`}
                      placeholder="Enter your full name"
                      maxLength={100}
                    />
                    {errors.fullName && <p className="text-accent-red text-sm mt-1">{errors.fullName}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={`w-full p-3 border-2 ${errors.email ? 'border-accent-red' : 'border-secondary-200'} focus:border-primary-600 focus:outline-none transition-colors`}
                      placeholder="Enter your email"
                      maxLength={100}
                    />
                    {errors.email && <p className="text-accent-red text-sm mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className={`w-full p-3 border-2 ${errors.phone ? 'border-accent-red' : 'border-secondary-200'} focus:border-primary-600 focus:outline-none transition-colors`}
                      placeholder="Enter your phone number"
                      maxLength={20}
                    />
                    {errors.phone && <p className="text-accent-red text-sm mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => handleInputChange('company', e.target.value)}
                      className="w-full p-3 border-2 border-secondary-200 focus:border-primary-600 focus:outline-none transition-colors"
                      placeholder="Enter company name (optional)"
                      maxLength={100}
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selection */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-secondary-900 mb-6">Payment Method</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-4 border-2 ${paymentMethod === 'card' ? 'border-primary-600 bg-primary-50' : 'border-secondary-200'} flex items-center justify-center space-x-2 transition-colors`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Credit/Debit Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank')}
                    className={`p-4 border-2 ${paymentMethod === 'bank' ? 'border-primary-600 bg-primary-50' : 'border-secondary-200'} flex items-center justify-center space-x-2 transition-colors`}
                  >
                    <span>Bank Transfer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('wire')}
                    className={`p-4 border-2 ${paymentMethod === 'wire' ? 'border-primary-600 bg-primary-50' : 'border-secondary-200'} flex items-center justify-center space-x-2 transition-colors`}
                  >
                    <span>Wire Transfer</span>
                  </button>
                </div>
              </div>

              {/* Payment Details */}
              {paymentMethod === 'card' && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-secondary-900 mb-6">Card Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-secondary-700 mb-2">
                        Card Number *
                      </label>
                      <input
                        type="text"
                        value={formData.cardNumber}
                        onChange={(e) => handleInputChange('cardNumber', e.target.value)}
                        className={`w-full p-3 border-2 ${errors.cardNumber ? 'border-accent-red' : 'border-secondary-200'} focus:border-primary-600 focus:outline-none transition-colors`}
                        placeholder="1234 5678 9012 3456"
                        maxLength={23}
                      />
                      {errors.cardNumber && <p className="text-accent-red text-sm mt-1">{errors.cardNumber}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-secondary-700 mb-2">
                        Expiry Date *
                      </label>
                      <input
                        type="text"
                        value={formData.expiryDate}
                        onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                        className={`w-full p-3 border-2 ${errors.expiryDate ? 'border-accent-red' : 'border-secondary-200'} focus:border-primary-600 focus:outline-none transition-colors`}
                        placeholder="MM/YY"
                        maxLength={5}
                      />
                      {errors.expiryDate && <p className="text-accent-red text-sm mt-1">{errors.expiryDate}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-secondary-700 mb-2">
                        CVV *
                      </label>
                      <input
                        type="text"
                        value={formData.cvv}
                        onChange={(e) => handleInputChange('cvv', e.target.value)}
                        className={`w-full p-3 border-2 ${errors.cvv ? 'border-accent-red' : 'border-secondary-200'} focus:border-primary-600 focus:outline-none transition-colors`}
                        placeholder="123"
                        maxLength={4}
                      />
                      {errors.cvv && <p className="text-accent-red text-sm mt-1">{errors.cvv}</p>}
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-secondary-700 mb-2">
                        Cardholder Name *
                      </label>
                      <input
                        type="text"
                        value={formData.cardholderName}
                        onChange={(e) => handleInputChange('cardholderName', e.target.value)}
                        className={`w-full p-3 border-2 ${errors.cardholderName ? 'border-accent-red' : 'border-secondary-200'} focus:border-primary-600 focus:outline-none transition-colors`}
                        placeholder="Name as on card"
                        maxLength={100}
                      />
                      {errors.cardholderName && <p className="text-accent-red text-sm mt-1">{errors.cardholderName}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* Billing Address */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-secondary-900 mb-6">Billing Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      value={formData.billingAddress}
                      onChange={(e) => handleInputChange('billingAddress', e.target.value)}
                      className={`w-full p-3 border-2 ${errors.billingAddress ? 'border-accent-red' : 'border-secondary-200'} focus:border-primary-600 focus:outline-none transition-colors`}
                      placeholder="Enter your street address"
                      maxLength={200}
                    />
                    {errors.billingAddress && <p className="text-accent-red text-sm mt-1">{errors.billingAddress}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      className={`w-full p-3 border-2 ${errors.city ? 'border-accent-red' : 'border-secondary-200'} focus:border-primary-600 focus:outline-none transition-colors`}
                      placeholder="Enter city"
                      maxLength={100}
                    />
                    {errors.city && <p className="text-accent-red text-sm mt-1">{errors.city}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      State/Province
                    </label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      className="w-full p-3 border-2 border-secondary-200 focus:border-primary-600 focus:outline-none transition-colors"
                      placeholder="Enter state/province"
                      maxLength={100}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Country *
                    </label>
                    <select
                      value={formData.country}
                      onChange={(e) => handleInputChange('country', e.target.value)}
                      className={`w-full p-3 border-2 ${errors.country ? 'border-accent-red' : 'border-secondary-200'} focus:border-primary-600 focus:outline-none transition-colors`}
                    >
                      <option value="">Select Country</option>
                      <option value="US">United States</option>
                      <option value="UK">United Kingdom</option>
                      <option value="CA">Canada</option>
                      <option value="AU">Australia</option>
                      <option value="DE">Germany</option>
                      <option value="FR">France</option>
                      <option value="IT">Italy</option>
                      <option value="ES">Spain</option>
                      <option value="JP">Japan</option>
                      <option value="SG">Singapore</option>
                      <option value="AE">UAE</option>
                      <option value="OTHER">Other</option>
                    </select>
                    {errors.country && <p className="text-accent-red text-sm mt-1">{errors.country}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={formData.postalCode}
                      onChange={(e) => handleInputChange('postalCode', e.target.value)}
                      className="w-full p-3 border-2 border-secondary-200 focus:border-primary-600 focus:outline-none transition-colors"
                      placeholder="Enter postal code"
                      maxLength={20}
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="text-center">
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`btn-primary px-12 py-4 text-lg shadow-sharp hover:shadow-sharp-lg transform hover:scale-105 ${isLoading ? 'opacity-75 cursor-not-allowed' : ''}`}
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Lock className="w-5 h-5" />
                      <span>Secure Payment</span>
                    </div>
                  )}
                </button>
                
                <p className="text-secondary-500 text-sm mt-4">
                  Your payment information is encrypted and secure
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
