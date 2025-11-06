'use client'

import TrustedForm from '@/app/components/TrustedForm';
import React, { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { validateZipCode, validateName, validatePhoneNumber, validateEmail, formatPhoneNumber, validateDateOfBirth } from '@/utils/validation'

const Hero = () => {
  // Form fields
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [gender, setGender] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [zipCode, setZipCode] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')

  // Loading and error states
  const [isLoadingLocation, setIsLoadingLocation] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [firstNameError, setFirstNameError] = useState<string>('')
  const [lastNameError, setLastNameError] = useState<string>('')
  const [genderError, setGenderError] = useState<string>('')
  const [dateOfBirthError, setDateOfBirthError] = useState<string>('')
  const [zipCodeError, setZipCodeError] = useState<string>('')
  const [phoneNumberError, setPhoneNumberError] = useState<string>('')
  const [emailError, setEmailError] = useState<string>('')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [trustedFormCertUrl, setTrustedFormCertUrl] = useState<string>('') // Will be used when API is enabled

  // Function to fetch user location using server-side IP detection (same as LeadProsper)
  const fetchUserLocation = useCallback(async () => {
    try {
      setIsLoadingLocation(true)
      // Use our API route that uses the same IP detection method as LeadProsper
      const response = await fetch('/api/get-location', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      
      if (data.zipCode) {
        setZipCode(data.zipCode)
      } else {
        // Keep empty if location not available
        setZipCode('')
      }
    } catch {
      // Keep empty on error
      setZipCode('')
    } finally {
      setIsLoadingLocation(false)
    }
  }, [])

  // Fetch location after initial render to avoid blocking FCP
  useEffect(() => {
    // Use requestIdleCallback for better performance, fallback to setTimeout
    const scheduleLocationFetch = () => {
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => fetchUserLocation(), { timeout: 2000 })
      } else {
        setTimeout(() => fetchUserLocation(), 100)
      }
    }
    
    scheduleLocationFetch()
  }, [fetchUserLocation])

  // Function to get cookie value
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getCookie = (name: string): string | null => { // Will be used when API is enabled
    if (typeof document === 'undefined') return null
    const value = `; ${document.cookie}`
    const parts = value.split(`; ${name}=`)
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null
    return null
  }

  // Function to set cookie
  const setCookie = (name: string, value: string, days: number = 30) => {
    if (typeof document === 'undefined') return
    const expires = new Date()
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`
  }

  // Handle TrustedForm certificate ready
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleTrustedFormReady = (certUrl: string, _token?: string) => {
    setTrustedFormCertUrl(certUrl)
    setCookie('trustedform_cert_url', certUrl, 30)
  }

  // Capture UTM parameters on mount
  useEffect(() => {
    if (typeof window === 'undefined') return

    const urlParams = new URLSearchParams(window.location.search)
    const utmSource = urlParams.get('utm_source')
    const utmId = urlParams.get('utm_id')
    const utmS1 = urlParams.get('utm_s1')

    // Store UTM parameters in cookies if they exist in URL
    if (utmSource) {
      setCookie('utm_source', utmSource, 30)
    }
    if (utmId) {
      setCookie('utm_id', utmId, 30)
    }
    if (utmS1) {
      setCookie('utm_s1', utmS1, 30)
    }
  }, [])

  // Handle phone number input with formatting
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    const input = e.target
    const cursorPosition = input.selectionStart || 0
    
    // Count how many digits are before the cursor in the current value
    let digitsBeforeCursor = 0
    for (let i = 0; i < cursorPosition && i < value.length; i++) {
      if (/\d/.test(value[i])) {
        digitsBeforeCursor++
      }
    }
    
    // Extract digits only from the new value
    const digits = value.replace(/\D/g, '')
    
    // Limit to 10 digits
    const limitedDigits = digits.slice(0, 10)
    
    // Format the phone number
    let formatted = ''
    if (limitedDigits.length === 0) {
      formatted = ''
    } else if (limitedDigits.length <= 3) {
      formatted = `(${limitedDigits}`
    } else if (limitedDigits.length <= 6) {
      formatted = `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3)}`
    } else {
      formatted = `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`
    }
    
    setPhoneNumber(formatted)
    
    // Calculate new cursor position based on digit count
    setTimeout(() => {
      let newCursorPosition = 0
      let digitCount = 0
      
      // Find the position in the formatted string that corresponds to the same number of digits
      for (let i = 0; i < formatted.length && digitCount < digitsBeforeCursor; i++) {
        if (/\d/.test(formatted[i])) {
          digitCount++
        }
        newCursorPosition = i + 1
      }
      
      // If we're at the end of digits, place cursor after the last digit
      if (digitCount === digitsBeforeCursor && digitsBeforeCursor === limitedDigits.length) {
        // Find the position after the last digit
        for (let i = formatted.length - 1; i >= 0; i--) {
          if (/\d/.test(formatted[i])) {
            newCursorPosition = i + 1
            break
          }
        }
      }
      
      // Ensure cursor position is within bounds
      newCursorPosition = Math.min(newCursorPosition, formatted.length)
      input.setSelectionRange(newCursorPosition, newCursorPosition)
    }, 0)
    
    // Clear error when user starts typing
    if (phoneNumberError) {
      setPhoneNumberError('')
    }
  }

  // Handle phone number backspace to remove formatting characters
  const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      const input = e.target as HTMLInputElement
      const cursorPosition = input.selectionStart || 0
      
      if (cursorPosition > 0) {
        // Check if cursor is on a formatting character ( ), -, or space
        const charBeforeCursor = phoneNumber[cursorPosition - 1]
        
        if (charBeforeCursor && !/\d/.test(charBeforeCursor)) {
          // If deleting a formatting character, remove it and the digit before it
          const digits = phoneNumber.replace(/\D/g, '')
          
          // Count digits before cursor position
          let digitCountBeforeCursor = 0
          for (let i = 0; i < cursorPosition - 1; i++) {
            if (/\d/.test(phoneNumber[i])) {
              digitCountBeforeCursor++
            }
          }
          
          // Remove the digit before the formatting character
          if (digitCountBeforeCursor > 0) {
            const newDigits = digits.slice(0, digitCountBeforeCursor - 1) + digits.slice(digitCountBeforeCursor)
            const formatted = formatPhoneNumber(newDigits)
            setPhoneNumber(formatted)
            
            // Set cursor position after deletion
            setTimeout(() => {
              let newPos = 0
              let count = 0
              for (let i = 0; i < formatted.length && count < digitCountBeforeCursor - 1; i++) {
                if (/\d/.test(formatted[i])) {
                  count++
                }
                newPos = i + 1
              }
              input.setSelectionRange(newPos, newPos)
            }, 0)
            
            e.preventDefault()
          }
        }
      }
    }
  }

  // Function to handle form submission
  const handleSubmit = async () => {
    // Validate all fields
    const firstNameValidation = validateName(firstName, 'First name')
    const lastNameValidation = validateName(lastName, 'Last name')
    const genderValidation = gender ? { valid: true } : { valid: false, error: 'Gender is required' }
    const dateOfBirthValidation = validateDateOfBirth(dateOfBirth)
    const zipCodeValidation = validateZipCode(zipCode)
    const phoneValidation = validatePhoneNumber(phoneNumber)
    const emailValidation = validateEmail(email)

    // Set errors
    if (!firstNameValidation.valid) {
      setFirstNameError(firstNameValidation.error || 'First name is required')
      return
    }
    setFirstNameError('')

    if (!lastNameValidation.valid) {
      setLastNameError(lastNameValidation.error || 'Last name is required')
      return
    }
    setLastNameError('')

    if (!genderValidation.valid) {
      setGenderError(genderValidation.error || 'Gender is required')
      return
    }
    setGenderError('')

    if (!dateOfBirthValidation.valid) {
      setDateOfBirthError(dateOfBirthValidation.error || 'Date of birth is required')
      return
    }
    setDateOfBirthError('')

    if (!zipCodeValidation.valid) {
      setZipCodeError(zipCodeValidation.error || 'Please enter a valid 5-digit ZIP code')
      return
    }
    setZipCodeError('')

    if (!phoneValidation.valid) {
      setPhoneNumberError(phoneValidation.error || 'Please enter a valid phone number')
      return
    }
    setPhoneNumberError('')

    if (!emailValidation.valid) {
      setEmailError(emailValidation.error || 'Please enter a valid email address')
      return
    }
    setEmailError('')

    // Get UTM parameters from cookies
    // TODO: Uncomment when LeadProsper credentials are configured
    // const subid1 = getCookie('utm_source') || ''
    // const subid2 = getCookie('utm_id') || ''
    // const subid3 = getCookie('utm_s1') || ''
    
    // Get TrustedForm certificate URL (from state or cookie)
    // TODO: Uncomment when LeadProsper credentials are configured
    // const certUrl = trustedFormCertUrl || getCookie('trustedform_cert_url') || ''
    
    // Get certificate from TrustedForm hidden field if available
    // TODO: Uncomment when LeadProsper credentials are configured
    // const certUrlElement = document.getElementById('xxTrustedFormCertUrl_0') as HTMLInputElement
    // const finalCertUrl = certUrl || certUrlElement?.value || ''

    setIsSubmitting(true)

    // Temporarily redirecting to thank you page - LeadProsper credentials not configured
    window.location.href = '/thankyou'

    // TODO: Uncomment below when LeadProsper credentials are configured
    /*
    try {
      const response = await fetch('/api/submit-fps', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          gender: gender,
          dateOfBirth: dateOfBirth,
          zipCode: zipCode,
          phoneNumber: phoneNumber.replace(/\D/g, ''), // Send digits only
          email: email.trim(),
          subid1: subid1,
          subid2: subid2,
          subid3: subid3,
          trustedformCertUrl: finalCertUrl,
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        // Redirect to thank you page or success page
        if (data.redirectUrl) {
          window.location.href = data.redirectUrl
        } else {
          // Fallback: redirect to a thank you page
          window.location.href = '/thankyou'
        }
      } else {
        // Handle error
        alert(data.error || 'There was an error submitting your form. Please try again.')
        setIsSubmitting(false)
      }
    } catch (error) {
      console.error('Form submission error:', error)
      alert('There was an error submitting your form. Please try again.')
      setIsSubmitting(false)
    }
    */
  }

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit()
    }
  }

  return (
    <div className='w-full min-h-[900px] sm:min-h-[1000px] md:min-h-[1100px] lg:min-h-[900px] xl:min-h-[500px] bg-linear-to-b from-[#8EC4F6] to-[#FFF] flex flex-col relative pb-24 md:pb-32 lg:py-20'>
      {/* TrustedForm Component */}
      <TrustedForm onCertificateReady={handleTrustedFormReady}/>

      
      {/* Background Illustration */}
        <div className='w-full absolute right-0 top-[85%] md:top-[70%] lg:top-[80%] xl:top-[35%] z-0 lg:max-w-5xl xl:max-w-3xl mx-auto'>
        <Image
          width={1000}
          height={1000}
          src='/landing-illustration.svg'
          alt='Modern city skyline with eco-friendly buildings'
          className='w-full h-auto max-h-[1000px] sm:max-h-[400px] lg:max-h-[700px] xl:max-h-[700px] object-contain'
          priority
          quality={90}
          loading="eager"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>

        {/* Main Content Section */}
        <div className='w-full flex-1 flex items-start justify-center lg:justify-center xl:justify-start px-8 sm:px-24 lg:px-32 xl:py-8 py-6 relative z-10'>
        <div className='w-full'>
          {/* Content */}
          <div className='max-w-2xl space-y-4 mx-auto xl:mx-0 py-0 lg:py-6'>
            <h1 className='text-[32px] font-extrabold text-[#12266D] leading-tight text-center lg:text-center xl:text-left max-w-[360px] lg:max-w-none mx-auto xl:mx-0'>
            Get $250,000 of Term Life Insurance Coverage for as low as $15 a month!
            </h1>
            
            <div className='bg-[#12266D] rounded-xl p-4 sm:p-6 max-w-xl mx-auto xl:mx-0 shadow-2xl relative z-10 mb-12 sm:mb-16 lg:mb-24'>
              <p className='text-white font-extrabold text-[18px] mb-4'>
                It takes just 2 minutes to request your quote
              </p>
              
              {/* Form Fields */}
              <div className='space-y-3'>
                {/* First Name and Last Name - Side by side on desktop */}
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  <div>
                    <input
                      type='text'
                      placeholder='First Name'
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value)
                        if (firstNameError) setFirstNameError('')
                      }}
                      onBlur={() => {
                        const validation = validateName(firstName, 'First name')
                        if (!validation.valid) {
                          setFirstNameError(validation.error || '')
                        } else {
                          setFirstNameError('')
                        }
                      }}
                      onKeyPress={handleKeyPress}
                      className={`w-full px-4 py-3 text-gray-900 text-[16px] font-semibold rounded-lg border transition-all duration-200 h-12 bg-white focus:outline-none focus:ring-2 ${
                        firstNameError
                          ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-orange-400 focus:border-orange-400'
                      }`}
                    />
                    {firstNameError && (
                      <p className="mt-1 text-sm text-red-600 font-medium">{firstNameError}</p>
                    )}
                  </div>
                  <div>
                    <input
                      type='text'
                      placeholder='Last Name'
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value)
                        if (lastNameError) setLastNameError('')
                      }}
                      onBlur={() => {
                        const validation = validateName(lastName, 'Last name')
                        if (!validation.valid) {
                          setLastNameError(validation.error || '')
                        } else {
                          setLastNameError('')
                        }
                      }}
                      onKeyPress={handleKeyPress}
                      className={`w-full px-4 py-3 text-gray-900 text-[16px] font-semibold rounded-lg border transition-all duration-200 h-12 bg-white focus:outline-none focus:ring-2 ${
                        lastNameError
                          ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-orange-400 focus:border-orange-400'
                      }`}
                    />
                    {lastNameError && (
                      <p className="mt-1 text-sm text-red-600 font-medium">{lastNameError}</p>
                    )}
                  </div>
                </div>

                {/* Gender and Zip Code - Side by side */}
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                  <div>
                    <select
                      value={gender}
                      onChange={(e) => {
                        setGender(e.target.value)
                        if (genderError) setGenderError('')
                      }}
                      onKeyPress={handleKeyPress}
                      className={`w-full px-4 py-3 text-gray-900 text-[16px] font-semibold rounded-lg border transition-all duration-200 h-12 bg-white focus:outline-none focus:ring-2 ${
                        genderError
                          ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-orange-400 focus:border-orange-400'
                      }`}
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                    {genderError && (
                      <p className="mt-1 text-sm text-red-600 font-medium">{genderError}</p>
                    )}
                  </div>
                  <div>
                    <input
                      type='text'
                      placeholder={isLoadingLocation ? 'Detecting location...' : 'Zip Code e.g. 11102'}
                      value={zipCode}
                      onChange={(e) => {
                        const value = e.target.value
                        // Only allow digits and limit to 5 characters
                        if (/^\d{0,5}$/.test(value)) {
                          setZipCode(value)
                          // Clear error when user starts typing
                          if (zipCodeError) {
                            setZipCodeError('')
                          }
                        }
                      }}
                      onBlur={() => {
                        const validation = validateZipCode(zipCode)
                        if (!validation.valid) {
                          setZipCodeError(validation.error || '')
                        } else {
                          setZipCodeError('')
                        }
                      }}
                      onKeyPress={handleKeyPress}
                      disabled={isLoadingLocation}
                      className={`w-full px-4 py-3 text-gray-900 text-[16px] font-semibold rounded-lg border transition-all duration-200 h-12 bg-white focus:outline-none focus:ring-2 ${
                        zipCodeError
                          ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-orange-400 focus:border-orange-400'
                      } ${
                        isLoadingLocation ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    />
                    {zipCodeError && (
                      <p className="mt-1 text-sm text-red-600 font-medium">{zipCodeError}</p>
                    )}
                  </div>
                </div>

                {/* Date of Birth */}
                <div>
                  <input
                    type='date'
                    placeholder='Date of Birth'
                    value={dateOfBirth}
                    onChange={(e) => {
                      setDateOfBirth(e.target.value)
                      if (dateOfBirthError) setDateOfBirthError('')
                    }}
                    onBlur={() => {
                      const validation = validateDateOfBirth(dateOfBirth)
                      if (!validation.valid) {
                        setDateOfBirthError(validation.error || '')
                      } else {
                        setDateOfBirthError('')
                      }
                    }}
                    onKeyPress={handleKeyPress}
                    max={new Date().toISOString().split('T')[0]}
                    className={`w-full px-4 py-3 text-gray-900 text-[16px] font-semibold rounded-lg border transition-all duration-200 h-12 bg-white focus:outline-none focus:ring-2 ${
                      dateOfBirthError
                        ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:ring-orange-400 focus:border-orange-400'
                    }`}
                  />
                  {dateOfBirthError && (
                    <p className="mt-1 text-sm text-red-600 font-medium">{dateOfBirthError}</p>
                  )}
                </div>

                {/* Phone Number */}
                <div>
                  <input
                    type='text'
                    placeholder='Phone Number (123) 456-7890'
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    onKeyDown={handlePhoneKeyDown}
                    onBlur={() => {
                      const validation = validatePhoneNumber(phoneNumber)
                      if (!validation.valid) {
                        setPhoneNumberError(validation.error || '')
                      } else {
                        setPhoneNumberError('')
                      }
                    }}
                    onKeyPress={handleKeyPress}
                    maxLength={14}
                    className={`w-full px-4 py-3 text-gray-900 text-[16px] font-semibold rounded-lg border transition-all duration-200 h-12 bg-white focus:outline-none focus:ring-2 ${
                      phoneNumberError
                        ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:ring-orange-400 focus:border-orange-400'
                    }`}
                  />
                  {phoneNumberError && (
                    <p className="mt-1 text-sm text-red-600 font-medium">{phoneNumberError}</p>
                  )}
                </div>

                {/* Email Address */}
                <div>
                  <input
                    type='email'
                    placeholder='Email Address'
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (emailError) setEmailError('')
                    }}
                    onBlur={() => {
                      const validation = validateEmail(email)
                      if (!validation.valid) {
                        setEmailError(validation.error || '')
                      } else {
                        setEmailError('')
                      }
                    }}
                    onKeyPress={handleKeyPress}
                    className={`w-full px-4 py-3 text-gray-900 text-[16px] font-semibold rounded-lg border transition-all duration-200 h-12 bg-white focus:outline-none focus:ring-2 ${
                      emailError
                        ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:ring-orange-400 focus:border-orange-400'
                    }`}
                  />
                  {emailError && (
                    <p className="mt-1 text-sm text-red-600 font-medium">{emailError}</p>
                  )}
                </div>

                {/* Continue Button */}
                <button 
                  onClick={handleSubmit}
                  disabled={isLoadingLocation || isSubmitting}
                  className={`w-full px-4 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 text-[16px] h-12 text-white ${
                    isLoadingLocation || isSubmitting
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-[#F7782B] hover:bg-[#e06c27]'
                  }`}
                >
                  {isLoadingLocation ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin text-white font-extrabold"></div>
                      Loading...
                    </>
                  ) : isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin text-white font-extrabold"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit <ArrowRight className='w-4 h-4 text-white font-semibold' />
                    </>
                  )}
                </button>

                {/* Privacy Policy Disclaimer */}
                <p className='text-white text-xs leading-relaxed mt-4 opacity-90'>
                  By clicking above, you agree to our Privacy Policy and to receive insurance offers from Fidelity Life, eFinancial or their partner agents at the email address or telephone numbers you provided, including autodialed, pre-recorded calls, artificial voice or text messages. You understand that consent is not a condition of purchase and your consent may be revoked at any time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Hero