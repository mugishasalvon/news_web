import { Link } from 'react-router-dom';

const AboutPage = () => (
  <div className="max-w-3xl mx-auto px-4 py-12">
    <h1 className="text-3xl font-bold text-slate-900 mb-6">About Us</h1>
    <p className="text-gray-600 leading-relaxed mb-4">
      INTEGO NEWS is your trusted source for professional written news across politics, technology, business, health, science, sports, entertainment, travel, food, environment, education, and opinion.
    </p>
    <p className="text-gray-600 leading-relaxed mb-4">
      Our mission is to deliver accurate, timely, and well-researched news stories that inform and empower our readers. Every article is written by experienced journalists and editors committed to editorial integrity.
    </p>
    <div className="mt-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
      <h2 className="text-lg font-bold text-slate-900 mb-2">Our Values</h2>
      <ul className="list-disc list-inside text-gray-600 space-y-2">
        <li>Accuracy and fact-checking</li>
        <li>Editorial independence</li>
        <li>Timely reporting</li>
        <li>Reader trust first</li>
      </ul>
    </div>
  </div>
);

export default AboutPage;
