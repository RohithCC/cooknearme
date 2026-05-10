import React from 'react'

const PrivacyPolicy = () => {
  return (
    <div>

      {/* Heading */}
      <div className='text-center text-2xl pt-10 text-[#707070]'>
        <p>PRIVACY <span className='text-gray-700 font-semibold'>POLICY</span></p>
      </div>

      {/* Content */}
      <div className='my-10 px-6 md:px-10 flex flex-col gap-8 text-sm text-gray-600 leading-6 max-w-5xl mx-auto'>

        {/* Intro */}
        <div>
          <p>
            Welcome to <b>Cook Near Me</b>. We respect your privacy and are committed to protecting your personal information. 
            This Privacy Policy explains how we collect, use, and safeguard your data when you use our platform to book cooks, 
            maids, cleaners, and caretakers in Bengaluru.
          </p>
        </div>

        {/* Section */}
        <div>
          <b className='text-gray-800'>1. Information We Collect</b>
          <p>
            We may collect personal details such as your name, mobile number, email address, location, and booking details 
            when you use our services. This information helps us provide a smooth and personalized experience.
          </p>
        </div>

        {/* Section */}
        <div>
          <b className='text-gray-800'>2. How We Use Your Information</b>
          <ul className='list-disc ml-6 mt-2'>
            <li>To connect you with verified cooks and service providers</li>
            <li>To manage bookings and service schedules</li>
            <li>To improve our platform and user experience</li>
            <li>To send notifications, updates, and customer support messages</li>
          </ul>
        </div>

        {/* Section */}
        <div>
          <b className='text-gray-800'>3. Data Security</b>
          <p>
            We use appropriate security measures to protect your personal data from unauthorized access, loss, or misuse. 
            Your information is handled securely and responsibly.
          </p>
        </div>

        {/* Section */}
        <div>
          <b className='text-gray-800'>4. Sharing of Information</b>
          <p>
            We do not sell or rent your personal information. Your details are only shared with verified service providers 
            to fulfill your booking requests.
          </p>
        </div>

        {/* Section */}
        <div>
          <b className='text-gray-800'>5. Cookies & Tracking</b>
          <p>
            Our website may use cookies to enhance your browsing experience and analyze usage patterns. 
            You can manage cookie preferences through your browser settings.
          </p>
        </div>

        {/* Section */}
        <div>
          <b className='text-gray-800'>6. Your Rights</b>
          <p>
            You have the right to access, update, or delete your personal data. 
            You can contact us anytime for privacy-related requests.
          </p>
        </div>

        {/* Section */}
        <div>
          <b className='text-gray-800'>7. Contact Us</b>
          <p>
            If you have any questions or concerns about this Privacy Policy, please contact us:
            <br />
            📧 support@cooknearme.com <br />
            📞 +91-9876543210
          </p>
        </div>

       

      </div>

    </div>
  )
}

export default PrivacyPolicy