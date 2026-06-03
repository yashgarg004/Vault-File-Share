import { Button } from '@/components/ui/button';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Check, 
  X, 
  Zap, 
  Crown, 
  Building2, 
  ArrowRight,
  Globe,
  Shield,
  Sparkles,
  Users,
  TrendingUp,
  HeadphonesIcon,
  Star
} from 'lucide-react';

const PricingPage = () => {
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' or 'yearly'
  const [isScrolled, setIsScrolled] = useState(false);

  // Scroll effect
  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const plans = [
    {
      name: 'Starter',
      icon: Zap,
      description: 'Perfect for occasional senders',
      monthlyPrice: 0,
      yearlyPrice: 0,
      popular: false,
      features: [
        { text: 'Up to 3 transfers per month', included: true },
        { text: 'Standard processing (2-3 days)', included: true },
        { text: 'Basic exchange rates', included: true },
        { text: 'Email support', included: true },
        { text: 'Transfer up to $500 per transaction', included: true },
        { text: 'Instant transfers', included: false },
        { text: 'Priority support', included: false },
        { text: 'Dedicated account manager', included: false },
        { text: 'API access', included: false }
      ],
      cta: 'Get Started Free',
      gradient: 'from-gray-600 to-gray-500'
    },
    {
      name: 'Professional',
      icon: Crown,
      description: 'For frequent international transfers',
      monthlyPrice: 9.99,
      yearlyPrice: 99,
      popular: true,
      features: [
        { text: 'Unlimited transfers', included: true },
        { text: 'Instant processing (under 1 hour)', included: true },
        { text: 'Best exchange rates (0.5% markup)', included: true },
        { text: 'Priority email & chat support', included: true },
        { text: 'Transfer up to $10,000 per transaction', included: true },
        { text: 'Multi-currency wallet', included: true },
        { text: 'Transaction history & analytics', included: true },
        { text: 'Dedicated account manager', included: false },
        { text: 'API access', included: false }
      ],
      cta: 'Start Free Trial',
      gradient: 'from-orange-600 to-orange-500'
    },
    {
      name: 'Business',
      icon: Building2,
      description: 'For businesses and high-volume users',
      monthlyPrice: 49.99,
      yearlyPrice: 499,
      popular: false,
      features: [
        { text: 'Unlimited transfers', included: true },
        { text: 'Instant processing (real-time)', included: true },
        { text: 'Wholesale exchange rates (0.2% markup)', included: true },
        { text: '24/7 priority support', included: true },
        { text: 'No transaction limits', included: true },
        { text: 'Multi-currency wallet', included: true },
        { text: 'Advanced analytics & reporting', included: true },
        { text: 'Dedicated account manager', included: true },
        { text: 'Full API access with webhooks', included: true },
        { text: 'Custom integrations', included: true },
        { text: 'Bulk transfer tools', included: true }
      ],
      cta: 'Contact Sales',
      gradient: 'from-purple-600 to-purple-500'
    }
  ];

  const getPrice = (plan) => {
    if (plan.monthlyPrice === 0) return 'Free';
    const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
    const period = billingCycle === 'monthly' ? 'month' : 'year';
    return (
      <>
        <span className="text-5xl font-bold">${price}</span>
        <span className="text-gray-400 ml-2">/{period}</span>
      </>
    );
  };

  const getSavings = (plan) => {
    if (plan.monthlyPrice === 0) return null;
    const monthlyCost = plan.monthlyPrice * 12;
    const savings = monthlyCost - plan.yearlyPrice;
    const percentage = Math.round((savings / monthlyCost) * 100);
    return billingCycle === 'yearly' ? (
      <span className="text-green-400 text-sm font-semibold">Save ${savings} ({percentage}%)</span>
    ) : null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950">
      {/* Fixed Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white/95 backdrop-blur-md shadow-md' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-row justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-yellow-400 rounded-lg flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <span className={`text-xl font-bold ${isScrolled ? 'text-gray-900' : 'text-white'}`}>
              SendGlobal
            </span>
          </div>

          <nav className="flex flex-row items-center gap-8">
            <Link to="/" className={`font-medium transition-colors ${
              isScrolled ? 'text-gray-900' : 'text-gray-100'
            } hover:text-orange-500`}>
              Home
            </Link>
            <Link to="/send" className={`font-medium transition-colors ${
              isScrolled ? 'text-gray-900' : 'text-gray-100'
            } hover:text-orange-500`}>
              Send
            </Link>
            <Link to="/receive" className={`font-medium transition-colors ${
              isScrolled ? 'text-gray-900' : 'text-gray-100'
            } hover:text-orange-500`}>
              Receive
            </Link>
            <Link to="/pricing" className={`font-medium transition-colors ${
              isScrolled ? 'text-gray-900' : 'text-gray-100'
            } hover:text-orange-500`}>
              Pricing
            </Link>
          </nav>

          <div className="flex flex-row items-center gap-4">
            <Link to="/login">
              <Button variant="ghost" className={`${
                isScrolled ? 'text-gray-900 hover:text-orange-600' : 'text-white hover:text-orange-400'
              }`}>
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button className='bg-orange-600 text-white hover:bg-orange-700 shadow-lg'>
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-7xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-4 py-2 mb-6">
            <Sparkles className="w-4 h-4 text-orange-400" />
            <span className="text-orange-300 text-sm font-medium">Simple, transparent pricing</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Choose the perfect plan
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-400">
              for your needs
            </span>
          </h1>

          <p className="text-gray-300 text-xl max-w-3xl mx-auto mb-12">
            Whether you're sending money occasionally or running a global business, 
            we have a plan that fits your transfer needs perfectly.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className={`text-lg font-medium transition-colors ${
              billingCycle === 'monthly' ? 'text-white' : 'text-gray-400'
            }`}>
              Monthly
            </span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
              className={`relative w-16 h-8 rounded-full transition-colors ${
                billingCycle === 'yearly' ? 'bg-orange-500' : 'bg-gray-600'
              }`}
            >
              <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                billingCycle === 'yearly' ? 'translate-x-8' : 'translate-x-0'
              }`} />
            </button>
            <span className={`text-lg font-medium transition-colors ${
              billingCycle === 'yearly' ? 'text-white' : 'text-gray-400'
            }`}>
              Yearly
            </span>
            <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm font-semibold">
              Save up to 17%
            </span>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan, index) => {
              const Icon = plan.icon;
              return (
                <div
                  key={index}
                  className={`relative rounded-3xl p-8 transition-all duration-300 ${
                    plan.popular
                      ? 'bg-white/10 backdrop-blur-md border-2 border-orange-500 scale-105 shadow-2xl shadow-orange-500/20'
                      : 'bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 hover:border-orange-500/30'
                  }`}
                >
                  {/* Popular Badge */}
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <div className="bg-gradient-to-r from-orange-600 to-orange-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg flex items-center gap-2">
                        <Star className="w-4 h-4 fill-current" />
                        Most Popular
                      </div>
                    </div>
                  )}

                  {/* Plan Icon & Name */}
                  <div className="mb-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${plan.gradient} rounded-2xl flex items-center justify-center mb-4 shadow-lg`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                    <p className="text-gray-400">{plan.description}</p>
                  </div>

                  {/* Price */}
                  <div className="mb-6">
                    <div className="text-white mb-2">
                      {getPrice(plan)}
                    </div>
                    {getSavings(plan)}
                  </div>

                  {/* CTA Button */}
                  <Button
                    className={`w-full mb-8 py-6 text-lg font-semibold rounded-xl transition-all duration-300 ${
                      plan.popular
                        ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white hover:shadow-2xl hover:scale-105'
                        : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'
                    }`}
                  >
                    {plan.cta}
                    <ArrowRight className="w-5 h-5 ml-2 inline" />
                  </Button>

                  {/* Features List */}
                  <div className="space-y-4">
                    <p className="text-gray-400 text-sm font-semibold uppercase tracking-wide">
                      What's included:
                    </p>
                    <ul className="space-y-3">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          {feature.included ? (
                            <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                          ) : (
                            <X className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                          )}
                          <span className={`text-sm ${
                            feature.included ? 'text-gray-300' : 'text-gray-600'
                          }`}>
                            {feature.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Comparison Table */}
      <section className="py-24 px-6 bg-white/5 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Compare all features</h2>
            <p className="text-gray-400 text-lg">See what's included in each plan</p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5">
                  <tr>
                    <th className="text-left py-6 px-8 text-white font-semibold text-lg">Features</th>
                    <th className="text-center py-6 px-6 text-white font-semibold text-lg">Starter</th>
                    <th className="text-center py-6 px-6 text-orange-400 font-semibold text-lg">Professional</th>
                    <th className="text-center py-6 px-6 text-white font-semibold text-lg">Business</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-5 px-8 text-gray-300">Monthly transfers</td>
                    <td className="text-center py-5 px-6 text-gray-400">Up to 3</td>
                    <td className="text-center py-5 px-6 text-white font-semibold">Unlimited</td>
                    <td className="text-center py-5 px-6 text-white font-semibold">Unlimited</td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-5 px-8 text-gray-300">Processing speed</td>
                    <td className="text-center py-5 px-6 text-gray-400">2-3 days</td>
                    <td className="text-center py-5 px-6 text-white">Under 1 hour</td>
                    <td className="text-center py-5 px-6 text-white font-semibold">Real-time</td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-5 px-8 text-gray-300">Exchange rate markup</td>
                    <td className="text-center py-5 px-6 text-gray-400">1.5%</td>
                    <td className="text-center py-5 px-6 text-white">0.5%</td>
                    <td className="text-center py-5 px-6 text-white font-semibold">0.2%</td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-5 px-8 text-gray-300">Transaction limit</td>
                    <td className="text-center py-5 px-6 text-gray-400">$500</td>
                    <td className="text-center py-5 px-6 text-white">$10,000</td>
                    <td className="text-center py-5 px-6 text-white font-semibold">Unlimited</td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-5 px-8 text-gray-300">Multi-currency wallet</td>
                    <td className="text-center py-5 px-6"><X className="w-5 h-5 text-gray-600 mx-auto" /></td>
                    <td className="text-center py-5 px-6"><Check className="w-5 h-5 text-green-400 mx-auto" /></td>
                    <td className="text-center py-5 px-6"><Check className="w-5 h-5 text-green-400 mx-auto" /></td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-5 px-8 text-gray-300">Priority support</td>
                    <td className="text-center py-5 px-6"><X className="w-5 h-5 text-gray-600 mx-auto" /></td>
                    <td className="text-center py-5 px-6"><Check className="w-5 h-5 text-green-400 mx-auto" /></td>
                    <td className="text-center py-5 px-6"><Check className="w-5 h-5 text-green-400 mx-auto" /></td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-5 px-8 text-gray-300">API access</td>
                    <td className="text-center py-5 px-6"><X className="w-5 h-5 text-gray-600 mx-auto" /></td>
                    <td className="text-center py-5 px-6"><X className="w-5 h-5 text-gray-600 mx-auto" /></td>
                    <td className="text-center py-5 px-6"><Check className="w-5 h-5 text-green-400 mx-auto" /></td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-5 px-8 text-gray-300">Dedicated account manager</td>
                    <td className="text-center py-5 px-6"><X className="w-5 h-5 text-gray-600 mx-auto" /></td>
                    <td className="text-center py-5 px-6"><X className="w-5 h-5 text-gray-600 mx-auto" /></td>
                    <td className="text-center py-5 px-6"><Check className="w-5 h-5 text-green-400 mx-auto" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Section */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto bg-gradient-to-br from-purple-900/50 to-blue-900/50 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-12">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mb-6">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Need an Enterprise plan?</h2>
              <p className="text-gray-300 mb-6">
                For large organizations with custom requirements, we offer tailored enterprise solutions 
                with volume discounts, dedicated infrastructure, and premium support.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-green-400" />
                  Custom pricing and volume discounts
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-green-400" />
                  Dedicated infrastructure
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-green-400" />
                  SLA guarantees
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-green-400" />
                  Advanced compliance & security
                </li>
              </ul>
              <Button className="bg-white text-purple-900 hover:bg-gray-100 font-semibold px-8 py-6 rounded-xl shadow-lg">
                Contact Sales Team
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-blue-500 rounded-3xl blur-2xl opacity-20"></div>
              <div className="relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <Shield className="w-10 h-10 text-purple-400" />
                    <div>
                      <h4 className="text-white font-semibold">Enterprise Security</h4>
                      <p className="text-gray-400 text-sm">SOC 2 & ISO 27001 certified</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Users className="w-10 h-10 text-blue-400" />
                    <div>
                      <h4 className="text-white font-semibold">Dedicated Support</h4>
                      <p className="text-gray-400 text-sm">24/7 premium support team</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <TrendingUp className="w-10 h-10 text-green-400" />
                    <div>
                      <h4 className="text-white font-semibold">Scalable Solution</h4>
                      <p className="text-gray-400 text-sm">Grows with your business</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 px-6 bg-white/5 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Frequently asked questions</h2>
            <p className="text-gray-400 text-lg">Everything you need to know about our pricing</p>
          </div>

          <div className="space-y-6">
            {[
              {
                question: 'Can I change my plan later?',
                answer: 'Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we\'ll prorate any charges.'
              },
              {
                question: 'What payment methods do you accept?',
                answer: 'We accept all major credit cards, debit cards, bank transfers, and popular digital wallets including PayPal and Apple Pay.'
              },
              {
                question: 'Is there a free trial available?',
                answer: 'Yes! The Professional plan comes with a 14-day free trial. No credit card required to start.'
              },
              {
                question: 'Are there any hidden fees?',
                answer: 'Absolutely not. We believe in transparent pricing. The only costs are the subscription fee and the exchange rate markup clearly stated in your plan.'
              },
              {
                question: 'Can I cancel my subscription anytime?',
                answer: 'Yes, you can cancel your subscription at any time. You\'ll continue to have access until the end of your billing period.'
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-colors">
                <h3 className="text-xl font-semibold text-white mb-3">{faq.question}</h3>
                <p className="text-gray-400">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-orange-600 to-orange-500 rounded-3xl p-12 text-center shadow-2xl">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to get started?</h2>
          <p className="text-orange-100 text-lg mb-8">
            Join thousands of users sending money globally with confidence
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button className="bg-white text-orange-600 hover:bg-gray-100 font-semibold px-8 py-6 text-lg rounded-xl shadow-lg">
                Start Free Trial
              </Button>
            </Link>
            <Button variant="outline" className="border-2 border-white text-white hover:bg-white/10 font-semibold px-8 py-6 text-lg rounded-xl">
              Schedule a Demo
            </Button>
          </div>
          <p className="text-orange-100 text-sm mt-6">
            No credit card required • Cancel anytime • 14-day free trial
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/30 backdrop-blur-sm border-t border-white/10 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="text-white font-bold mb-4">Company</h4>
              <ul className="space-y-2">
                <li><Link to="/about" className="text-gray-400 hover:text-orange-500">About Us</Link></li>
                <li><Link to="/careers" className="text-gray-400 hover:text-orange-500">Careers</Link></li>
                <li><Link to="/press" className="text-gray-400 hover:text-orange-500">Press</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Product</h4>
              <ul className="space-y-2">
                <li><Link to="/features" className="text-gray-400 hover:text-orange-500">Features</Link></li>
                <li><Link to="/pricing" className="text-gray-400 hover:text-orange-500">Pricing</Link></li>
                <li><Link to="/security" className="text-gray-400 hover:text-orange-500">Security</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Support</h4>
              <ul className="space-y-2">
                <li><Link to="/help" className="text-gray-400 hover:text-orange-500">Help Center</Link></li>
                <li><Link to="/contact" className="text-gray-400 hover:text-orange-500">Contact Us</Link></li>
                <li><Link to="/faq" className="text-gray-400 hover:text-orange-500">FAQ</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li><Link to="/privacy" className="text-gray-400 hover:text-orange-500">Privacy Policy</Link></li>
                <li><Link to="/terms" className="text-gray-400 hover:text-orange-500">Terms of Service</Link></li>
                <li><Link to="/compliance" className="text-gray-400 hover:text-orange-500">Compliance</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 text-center">
            <p className="text-gray-400 text-sm">© 2026 SendGlobal. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PricingPage;
