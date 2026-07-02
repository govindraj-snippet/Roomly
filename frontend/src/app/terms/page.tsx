export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
        <div className="prose prose-lg max-w-none">
          <p className="text-sm text-gray-600 mb-8">Last updated: July 2026</p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <p>By accessing or using Roomly, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using our services.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. Description of Service</h2>
            <p>Roomly is a roommate matching platform that helps users find compatible roommates based on lifestyle preferences, budget, and location. Our services include:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>User profile creation and management</li>
              <li>Preference-based matching algorithm</li>
              <li>Discovery and search features</li>
              <li>In-app messaging between matched users</li>
              <li>Safety features (blocking, reporting)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. User Responsibilities</h2>
            <p>As a user of Roomly, you agree to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Provide accurate and truthful information</li>
              <li>Maintain the security of your account</li>
              <li>Be respectful in all interactions with other users</li>
              <li>Not use the platform for any illegal or unauthorized purpose</li>
              <li>Not impersonate any person or entity</li>
              <li>Not harass, abuse, or harm other users</li>
              <li>Not post false or misleading information</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Prohibited Activities</h2>
            <p>You may not use Roomly to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Solicit money or financial information from other users</li>
              <li>Advertise or promote commercial services</li>
              <li>Share others' personal information without consent</li>
              <li>Attempt to gain unauthorized access to our systems</li>
              <li>Use automated tools to scrape or harvest data</li>
              <li>Interfere with or disrupt our services</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Content and Conduct</h2>
            <p>Roomly reserves the right to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Review and remove any content that violates these terms</li>
              <li>Suspend or terminate accounts for violations</li>
              <li>Report illegal activity to law enforcement</li>
              <li>Cooperate with legal investigations</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Disclaimer of Warranties</h2>
            <p>Roomly is provided "as is" without any warranties, expressed or implied. We do not guarantee:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>The accuracy or reliability of user-provided information</li>
              <li>The compatibility or suitability of any match</li>
              <li>Uninterrupted or error-free service</li>
              <li>The security of the platform (though we strive to maintain it)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Limitation of Liability</h2>
            <p>Roomly and its operators shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the service. This includes, but is not limited to, damages from:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Loss of data or information</li>
              <li>Unfavorable roommate matches</li>
              <li>Interactions with other users</li>
              <li>Service interruptions or errors</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">8. Account Termination</h2>
            <p>We may suspend or terminate your account at any time for:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Violation of these Terms of Service</li>
              <li> fraudulent or suspicious activity</li>
              <li>Extended period of inactivity</li>
              <li>At your request (you may delete your account at any time)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">9. Changes to Terms</h2>
            <p>We reserve the right to modify these terms at any time. We will notify users of significant changes via email or through the platform. Your continued use of Roomly after modifications constitutes acceptance of the updated terms.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">10. Governing Law</h2>
            <p>These Terms of Service shall be governed by and construed in accordance with the laws of India, without regard to its conflict of law provisions.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">11. Contact Us</h2>
            <p>If you have any questions about these Terms of Service, please contact us at:</p>
            <p className="mt-2"><strong>Email:</strong> legal@roomly.com</p>
          </section>
        </div>
      </div>
    </div>
  )
}
