import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Clock, Users, Star, ArrowRight, Sparkles, Calendar, 
  Shield, Globe, Award, TrendingUp, UserPlus, Search,
  Video, CheckCircle, Zap, Heart
} from 'lucide-react';

const Home = () => {
  const [stats, setStats] = useState({ users: 0, skills: 0, sessions: 0 });
  const [isVisible, setIsVisible] = useState({});
  const observerRefs = useRef([]);

  // Animated counter
  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;
    
    const targets = { users: 5000, skills: 12000, sessions: 25000 };
    let current = { users: 0, skills: 0, sessions: 0 };
    
    const timer = setInterval(() => {
      current = {
        users: Math.min(current.users + targets.users / steps, targets.users),
        skills: Math.min(current.skills + targets.skills / steps, targets.skills),
        sessions: Math.min(current.sessions + targets.sessions / steps, targets.sessions)
      };
      
      setStats({
        users: Math.floor(current.users),
        skills: Math.floor(current.skills),
        sessions: Math.floor(current.sessions)
      });
      
      if (current.users >= targets.users) clearInterval(timer);
    }, interval);
    
    return () => clearInterval(timer);
  }, []);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(prev => ({ ...prev, [entry.target.id]: true }));
          }
        });
      },
      { threshold: 0.1 }
    );

    observerRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  const addToRefs = (el) => {
    if (el && !observerRefs.current.includes(el)) {
      observerRefs.current.push(el);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6 animate-fade-in">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-medium">Join 5,000+ learners worldwide</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold mb-6 animate-slide-up">
              Learn Anything. Teach Anything.
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-pink-200">
                No Money Required.
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl mb-10 text-indigo-100 max-w-3xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
              Exchange skills with people around the world using time credits. Your knowledge is valuable - share it and learn something new!
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <Link 
                to="/register" 
                className="group bg-white text-indigo-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 flex items-center justify-center gap-2"
              >
                Get Started Free
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                to="#how-it-works" 
                className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white hover:text-indigo-600 transition-all duration-300 flex items-center justify-center gap-2"
              >
                How It Works
                <Video className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
        
        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </div>
      </div>

      {/* How It Works Section */}
      <div id="how-it-works" ref={addToRefs} className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Start exchanging skills in four simple steps
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                icon: UserPlus,
                title: 'Create Profile & List Skills',
                description: 'Sign up in seconds and showcase the skills you can teach. Get 10 free credits to start!',
                color: 'from-blue-500 to-cyan-500'
              },
              {
                step: '02',
                icon: Search,
                title: 'Find Perfect Matches',
                description: 'Browse thousands of skills or let our AI match you with the perfect learning partner.',
                color: 'from-purple-500 to-pink-500'
              },
              {
                step: '03',
                icon: Calendar,
                title: 'Schedule Sessions',
                description: 'Book flexible time slots that work for both of you. Video, audio, or in-person options.',
                color: 'from-orange-500 to-red-500'
              },
              {
                step: '04',
                icon: Award,
                title: 'Learn & Earn Credits',
                description: 'Complete sessions to learn new skills and earn credits by teaching others.',
                color: 'from-green-500 to-emerald-500'
              }
            ].map((item, index) => (
              <div
                key={index}
                className={`relative group transition-all duration-500 ${
                  isVisible['how-it-works'] 
                    ? 'opacity-100 translate-y-0' 
                    : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 h-full">
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-5xl font-bold text-gray-100">{item.step}</span>
                    <div className={`p-4 rounded-xl bg-gradient-to-br ${item.color} transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                      <item.icon className="h-8 w-8 text-white" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" ref={addToRefs} className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Why Choose SkillSwap?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need for seamless skill exchange
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: 'AI-Powered Matching',
                description: 'Our smart algorithm connects you with the perfect learning partners based on your interests and availability.',
                color: 'text-yellow-500'
              },
              {
                icon: Calendar,
                title: 'Flexible Scheduling',
                description: 'Book sessions that fit your schedule. Choose video calls, audio, or in-person meetings.',
                color: 'text-blue-500'
              },
              {
                icon: Clock,
                title: 'Time Credit System',
                description: 'Fair exchange where 1 hour = 1 credit. Everyone\'s time is valued equally.',
                color: 'text-green-500'
              },
              {
                icon: Shield,
                title: 'Verified Reviews',
                description: 'Build trust with our authentic review system. See ratings from real users.',
                color: 'text-purple-500'
              },
              {
                icon: Globe,
                title: 'Global Community',
                description: 'Connect with learners and teachers from around the world. Learn languages, cultures, and more.',
                color: 'text-pink-500'
              },
              {
                icon: Award,
                title: 'Achievement Badges',
                description: 'Earn badges as you complete sessions and build your reputation in the community.',
                color: 'text-orange-500'
              }
            ].map((feature, index) => (
              <div
                key={index}
                className={`group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 ${
                  isVisible['features'] 
                    ? 'opacity-100 translate-y-0' 
                    : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className={`inline-flex p-4 rounded-xl bg-gray-50 ${feature.color} mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div id="stats" ref={addToRefs} className="py-20 bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12 text-center">
            <div className={`transition-all duration-1000 ${isVisible['stats'] ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
              <div className="text-5xl md:text-6xl font-extrabold mb-2">
                {stats.users.toLocaleString()}+
              </div>
              <div className="text-xl text-indigo-200">Active Users</div>
            </div>
            <div className={`transition-all duration-1000 ${isVisible['stats'] ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`} style={{ transitionDelay: '200ms' }}>
              <div className="text-5xl md:text-6xl font-extrabold mb-2">
                {stats.skills.toLocaleString()}+
              </div>
              <div className="text-xl text-indigo-200">Skills Exchanged</div>
            </div>
            <div className={`transition-all duration-1000 ${isVisible['stats'] ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`} style={{ transitionDelay: '400ms' }}>
              <div className="text-5xl md:text-6xl font-extrabold mb-2">
                {stats.sessions.toLocaleString()}+
              </div>
              <div className="text-xl text-indigo-200">Sessions Completed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div id="testimonials" ref={addToRefs} className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              What Our Users Say
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Real stories from our community members
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Sarah Johnson',
                role: 'Graphic Designer',
                avatar: 'https://i.pravatar.cc/150?img=1',
                content: 'SkillSwap changed my life! I learned Spanish from a native speaker while teaching web design. The credit system makes it so fair and accessible.',
                rating: 5
              },
              {
                name: 'Michael Chen',
                role: 'Software Developer',
                avatar: 'https://i.pravatar.cc/150?img=13',
                content: 'Amazing platform! I\'ve taught programming to 20+ people and learned photography, cooking, and guitar. The community is incredibly supportive.',
                rating: 5
              },
              {
                name: 'Emma Williams',
                role: 'Marketing Specialist',
                avatar: 'https://i.pravatar.cc/150?img=5',
                content: 'The best decision I made this year. I\'ve connected with people worldwide, learned new skills, and made lasting friendships. Highly recommend!',
                rating: 5
              }
            ].map((testimonial, index) => (
              <div
                key={index}
                className={`bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 ${
                  isVisible['testimonials'] 
                    ? 'opacity-100 translate-y-0' 
                    : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 leading-relaxed italic">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-4">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <div className="font-bold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Final CTA Section */}
      <div className="relative py-20 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white opacity-5 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Start Learning?
          </h2>
          <p className="text-xl md:text-2xl mb-10 text-indigo-100">
            Join thousands of people exchanging skills and building meaningful connections
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-indigo-600 px-10 py-5 rounded-xl font-bold text-lg hover:bg-indigo-50 transition-all duration-300 shadow-2xl hover:scale-105"
          >
            <Heart className="h-6 w-6" />
            Join SkillSwap Today
            <ArrowRight className="h-6 w-6" />
          </Link>
          <p className="mt-6 text-indigo-200">
            No credit card required • 10 free credits to start • Cancel anytime
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
