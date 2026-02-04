import { Link } from 'react-router-dom';
import { Briefcase, MapPin, Clock, Users, Heart, Zap, Globe, ArrowRight } from 'lucide-react';

const CareersPage = () => {
  const benefits = [
    { icon: Heart, title: 'Health Insurance', description: 'Comprehensive medical coverage for you and your family' },
    { icon: Zap, title: 'Flexible Work', description: 'Remote-friendly with flexible working hours' },
    { icon: Users, title: 'Great Team', description: 'Work with passionate journalists and tech professionals' },
    { icon: Globe, title: 'Impact', description: 'Your work reaches millions of readers worldwide' }
  ];

  const openPositions = [
    {
      title: 'Senior Political Reporter',
      department: 'Editorial',
      location: 'Addis Ababa',
      type: 'Full-time',
      description: 'Cover Ethiopian politics, parliament proceedings, and government policies.'
    },
    {
      title: 'Sports Journalist',
      department: 'Editorial',
      location: 'Addis Ababa',
      type: 'Full-time',
      description: 'Report on Ethiopian Premier League, international sports, and athletics.'
    },
    {
      title: 'Video Editor',
      department: 'Multimedia',
      location: 'Remote',
      type: 'Full-time',
      description: 'Edit and produce video content for our digital platforms.'
    },
    {
      title: 'Social Media Manager',
      department: 'Marketing',
      location: 'Addis Ababa',
      type: 'Full-time',
      description: 'Manage our social media presence and grow our audience.'
    },
    {
      title: 'Freelance Contributors',
      department: 'Editorial',
      location: 'Remote',
      type: 'Contract',
      description: 'Write opinion pieces, analysis, and investigative reports.'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl lg:text-5xl font-bold mb-6">
              Join Our Team
            </h1>
            <p className="text-xl text-blue-100 leading-relaxed">
              Help us shape the future of Ethiopian journalism. We're looking for 
              passionate individuals who believe in the power of accurate reporting.
            </p>
          </div>
        </div>
      </section>

      {/* Why Join Us */}
      <section className="py-16 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold text-neutral-900 mb-4">Why Work at BEFA Press?</h2>
            <p className="text-neutral-600 text-lg max-w-2xl mx-auto">
              We offer more than just a job – we offer a chance to make a difference in how 
              Ethiopia's story is told to the world.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit) => (
              <div key={benefit.title} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                  <benefit.icon className="w-6 h-6 text-blue-900" />
                </div>
                <h3 className="font-semibold text-neutral-900 mb-2">{benefit.title}</h3>
                <p className="text-neutral-600 text-sm">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-12">
            <div>
              <h2 className="font-serif text-3xl font-bold text-neutral-900 mb-2">Open Positions</h2>
              <p className="text-neutral-600">Find your next career opportunity with us</p>
            </div>
            <div className="flex items-center gap-2 mt-4 md:mt-0 text-neutral-500">
              <Briefcase className="w-5 h-5" />
              <span>{openPositions.length} positions available</span>
            </div>
          </div>

          <div className="space-y-4">
            {openPositions.map((position) => (
              <div 
                key={position.title} 
                className="bg-white border border-neutral-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-md transition-all group"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-serif text-xl font-bold text-neutral-900 group-hover:text-blue-900 transition-colors">
                      {position.title}
                    </h3>
                    <p className="text-neutral-600 mt-1">{position.description}</p>
                    <div className="flex flex-wrap gap-4 mt-4">
                      <span className="flex items-center text-sm text-neutral-500">
                        <Users className="w-4 h-4 mr-1" />
                        {position.department}
                      </span>
                      <span className="flex items-center text-sm text-neutral-500">
                        <MapPin className="w-4 h-4 mr-1" />
                        {position.location}
                      </span>
                      <span className="flex items-center text-sm text-neutral-500">
                        <Clock className="w-4 h-4 mr-1" />
                        {position.type}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/contact?subject=career&position=${encodeURIComponent(position.title)}`}
                    className="px-6 py-3 bg-blue-900 text-white font-medium rounded-lg hover:bg-blue-800 transition-colors flex items-center justify-center whitespace-nowrap"
                  >
                    Apply Now
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* General Application */}
      <section className="py-16 bg-neutral-900 text-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl font-bold mb-4">Don't See a Perfect Fit?</h2>
          <p className="text-neutral-300 text-lg mb-8 max-w-2xl mx-auto">
            We're always looking for talented individuals to join our team. Send us your 
            resume and we'll keep you in mind for future opportunities.
          </p>
          <Link
            to="/contact?subject=general-application"
            className="px-8 py-4 bg-white text-neutral-900 font-semibold rounded-lg hover:bg-neutral-100 transition-colors inline-flex items-center"
          >
            Submit General Application
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default CareersPage;
