export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
        <div className="prose prose-lg max-w-none">
          <p className="text-sm text-gray-600 mb-8">Last updated: July 2026</p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. Information We Collect</h2>
            <p>Roomly collects information you provide directly to us, including:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li><strong>Account Information:</strong> Name, email address, phone number, and password</li>
              <li><strong>Profile Information:</strong> Bio, profile photo, and preferences</li>
              <li><strong>Lifestyle Preferences:</strong> Smoking, drinking, dietary habits, sleep schedule, cleanliness level</li>
              <li><strong>Location Information:</strong> Preferred city and areas for roommate search</li>
              <li><strong>Budget Information:</strong> Rent budget range</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Provide, maintain, and improve our services</li>
              <li>Match you with compatible roommates based on your preferences</li>
              <li>Process your requests and transactions</li>
              <li>Send you notifications about matches, messages, and other updates</li>
              <li>Respond to your questions and provide customer support</li>
              <li>Detect, prevent, and address technical issues and fraudulent activity</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. Information Sharing</h2>
            <p>We do not sell your personal information. We may share your information in the following circumstances:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li><strong>With Other Users:</strong> Your profile information is visible to other users looking for roommates</li>
              <li><strong>With Service Providers:</strong> We share data with trusted third parties who help us operate our platform</li>
              <li><strong>For Legal Reasons:</strong> We may disclose information if required by law or to protect our rights</li>
              <li><strong>With Your Consent:</strong> We may share information with your consent</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Data Security</h2>
            <p>We implement appropriate technical and organizational measures to protect your personal information against unauthorized or unlawful processing, accidental loss, destruction, or damage. However, no method of transmission over the internet is 100% secure.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Access and receive a copy of your personal data</li>
              <li>Rectify inaccurate or incomplete personal data</li>
              <li>Request deletion of your personal data</li>
              <li>Object to processing of your personal data</li>
              <li>Withdraw consent at any time</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Children's Privacy</h2>
            <p>Roomly is not intended for users under 18 years of age. We do not knowingly collect personal information from children under 18.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us at:</p>
            <p className="mt-2"><strong>Email:</strong> privacy@roomly.com</p>
          </section>
        </div>
      </div>
    </div>
  )
}
