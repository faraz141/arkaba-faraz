"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "@/components/checkoutform";
import { motion } from "framer-motion";
import { 
  Users, 
  Star, 
  Award, 
  GraduationCap,
  CheckCircle,
  DollarSign,
  ArrowRight,
  Shield,
  Heart,
  BookOpen,
  Calendar,
  Mail,
  Phone,
  User,
  Building,
  CreditCard,
  Eye,
  EyeOff,
  AlertCircle
} from "lucide-react";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const membershipTypes = [
  {
    id: "full",
    title: "Full",
    price: "$50",
    description: "A full member must be certified by the BACB (BCBA-D, BCBA, BCaBA).",
    icon: <Award className="h-8 w-8" />,
    features: ["Voting privileges", "All member benefits", "Professional status"],
    color: "bg-red-600"
  },
  {
    id: "affiliate",
    title: "Affiliate",
    price: "$25",
    description: "Affiliate members are members who do not meet the criteria for full or student & BT/Paraprofessional membership.",
    icon: <Users className="h-8 w-8" />,
    features: ["All member benefits", "Networking opportunities", "Professional development"],
    color: "bg-red-500"
  },
  {
    id: "studentBT",
    title: "Student & BT/Paraprofessional",
    price: "$10",
    description: "Student & BT/paraprofessional members are members that are currently enrolled in coursework and/or work in an applied setting as a paraprofessional or a Behavior Tech.",
    icon: <GraduationCap className="h-8 w-8" />,
    features: ["Student portal access", "Reduced conference fees", "Exam prep discounts"],
    color: "bg-red-400"
  }
];

const benefits = [
  {
    icon: <BookOpen className="h-5 w-5" />,
    text: "Free CEU Events"
  },
  {
    icon: <Users className="h-5 w-5" />,
    text: "Networking Opportunities"
  },
  {
    icon: <Calendar className="h-5 w-5" />,
    text: "Reduced fees for annual conference"
  },
  {
    icon: <GraduationCap className="h-5 w-5" />,
    text: "Student Members receive substantially reduced fees for the annual conference"
  },
  {
    icon: <Award className="h-5 w-5" />,
    text: "Full and Professional members receive voting privileges for annual board elections"
  },
  {
    icon: <Shield className="h-5 w-5" />,
    text: "Student Members receive access to a private Student Portal that contains videos and discounts to exam prep materials"
  }
];

export default function MembershipPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  // Redirect authenticated users to members portal
  useEffect(() => {
    if (status === "authenticated" && session) {
      router.push("/members-portal");
    }
  }, [session, status, router]);

  // Show loading while checking authentication
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render the page if user is authenticated (will redirect)
  if (status === "authenticated") {
    return null;
  }

  const [clientSecret, setClientSecret] = useState("");
  const [msg, setMsg] = useState("");
  const [selectedType, setSelectedType] = useState("full");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    feedback: "",
    checks: {
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false
    }
  });

  // Form validation state
  const [formErrors, setFormErrors] = useState({});
  const [isFormValid, setIsFormValid] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    lastName: "",
    email: "",
    phone: "",
    bcba: "",
    affiliation: "",
    password: "",
    role: "full",
    billingName: "",
    billingAddress: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    
    // Password strength validation
    if (name === "password") {
      const checks = {
        length: value.length >= 8,
        uppercase: /[A-Z]/.test(value),
        lowercase: /[a-z]/.test(value),
        number: /[0-9]/.test(value),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(value)
      };
      
      const score = Object.values(checks).filter(Boolean).length;
      let feedback = "";
      
      if (score === 0) feedback = "Very Weak";
      else if (score === 1) feedback = "Weak";
      else if (score === 2) feedback = "Fair";
      else if (score === 3) feedback = "Good";
      else if (score === 4) feedback = "Strong";
      else feedback = "Very Strong";
      
      setPasswordStrength({
        score,
        feedback,
        checks
      });
    }

    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleMembershipSelect = (type) => {
    setSelectedType(type);
    setForm((f) => ({ ...f, role: type }));
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    
    // Required field validation
    if (!form.fullName.trim()) errors.fullName = "Full name is required";
    if (!form.lastName.trim()) errors.lastName = "Last name is required";
    if (!form.email.trim()) errors.email = "Email is required";
    if (!form.billingName.trim()) errors.billingName = "Billing name is required";
    if (!form.billingAddress.trim()) errors.billingAddress = "Billing address is required";
    
    // Email validation
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = "Please enter a valid email address";
    }
    
    // Password validation
    if (!form.password) {
      errors.password = "Password is required";
    } else if (passwordStrength.score < 4) {
      errors.password = "Password must be at least 'Strong' (meet 4 out of 5 requirements)";
    }
    
    setFormErrors(errors);
    setIsFormValid(Object.keys(errors).length === 0);
    
    return Object.keys(errors).length === 0;
  };

  // Handle form submission
  const handleFormSubmit = () => {
    if (validateForm()) {
      // Form is valid, proceed with payment
      console.log("Form is valid, proceeding with payment");
    }
  };

  // Real-time validation on form changes
  useEffect(() => {
    if (Object.keys(form).some(key => form[key])) {
      // Only validate if user has started filling the form
      validateForm();
    }
  }, [form, passwordStrength.score]);

  useEffect(() => {
    fetch("/api/charge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: form.role,
        email: form.email || "placeholder@example.com",
        onlyIntent: true,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.clientSecret) setClientSecret(data.clientSecret);
        else setMsg(data.error || "Failed to initialize payment.");
      })
      .catch(() => setMsg("Error connecting to payment service."));
  }, []); // only run once

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-red-600 via-red-700 to-red-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/90 to-red-800/90"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-6"
            >
              <Users className="h-8 w-8 text-white" />
            </motion.div>
            
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              Join ArkABA
            </h1>
            
            <p className="text-lg sm:text-xl text-red-100 max-w-3xl mx-auto mb-6 leading-relaxed">
              Become part of Arkansas's premier behavior analysis community. 
              Access exclusive benefits, networking opportunities, and professional development resources.
            </p>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="#membership-types"
                className="inline-flex items-center px-6 py-3 bg-white text-red-700 font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
              >
                View Membership Options
                <ArrowRight className="ml-2 h-4 w-4" />
              </motion.a>
              
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="#benefits"
                className="inline-flex items-center px-6 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-red-700 transition-all"
              >
                See Benefits
                <Star className="ml-2 h-4 w-4" />
              </motion.a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Why Join Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              Why become an ArkABA member?
            </h2>
            <div className="w-16 h-1 bg-red-600 mx-auto mb-6"></div>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Not only do you get discounts on our annual conference, but you also get access to 
              <strong className="text-red-600"> FREE </strong> 
              or highly discounted 1-hr CEU opportunities through the year.
            </p>
          </motion.div>

          {/* ACE Provider Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-block p-4 bg-gray-50 rounded-xl">
              <img 
                src="https://www.arkaba.org/wp-content/uploads/2020/03/ace-cont-ed-provider_orig.jpeg" 
                alt="ACE Continuing Education Provider" 
                className="max-w-xs mx-auto"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Membership Types */}
      <section id="membership-types" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              Types of Membership
            </h2>
            <div className="w-16 h-1 bg-red-600 mx-auto"></div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-6 mb-8"
          >
            {membershipTypes.map((type, index) => (
              <motion.div
                key={type.id}
                variants={fadeInUp}
                whileHover={{ y: -5 }}
                className={`bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all cursor-pointer ${
                  selectedType === type.id ? 'ring-2 ring-red-500' : ''
                }`}
                onClick={() => handleMembershipSelect(type.id)}
              >
                <div className={`inline-flex items-center justify-center w-14 h-14 ${type.color} text-white rounded-full mb-4`}>
                  {type.icon}
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-2">{type.title}</h3>
                <div className="text-2xl font-bold text-red-600 mb-3">{type.price}/year</div>
                
                <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                  {type.description}
                </p>
                
                <ul className="space-y-2">
                  {type.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center text-sm text-gray-600">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>

          {/* Student Notice */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center"
          >
            <div className="flex items-center justify-center mb-3">
              <GraduationCap className="h-6 w-6 text-blue-600 mr-2" />
              <h3 className="text-lg font-semibold text-blue-800">Student Verification Required</h3>
            </div>
            <p className="text-blue-700 text-sm">
              Students: Please send an email to{' '}
              <a href="mailto:board@arkaba.org" className="font-semibold hover:underline">
                board@arkaba.org
              </a>{' '}
              verifying student status, including proof of enrollment in an academic degree program, 
              internship, or residency program relevant to a career in behavior analysis.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              Member Benefits
            </h2>
            <div className="w-16 h-1 bg-red-600 mx-auto"></div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                whileHover={{ y: -3 }}
                className="bg-gray-50 rounded-xl p-5 hover:shadow-lg transition-all border border-gray-200"
              >
                <div className="flex items-start">
                  <div className="text-red-600 mr-3 mt-1">
                    {benefit.icon}
                  </div>
                  <span className="text-gray-700 font-medium">{benefit.text}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Membership Fees */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              Membership Fees
            </h2>
            <div className="w-16 h-1 bg-red-600 mx-auto mb-6"></div>
            <p className="text-lg text-gray-600">
              All fees include one-year membership that begins on date registered
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-6"
          >
            {membershipTypes.map((type, index) => (
              <motion.div
                key={type.id}
                variants={fadeInUp}
                whileHover={{ y: -3 }}
                className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-all"
              >
                <div className={`inline-flex items-center justify-center w-16 h-16 ${type.color} text-white rounded-full mb-4`}>
                  {type.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{type.title}</h3>
                <div className="text-3xl font-bold text-red-600">{type.price}/year</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Signup Form */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              Ready to become a member?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Join below to get all the perks!
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="bg-gray-50 rounded-xl shadow-xl p-8 border border-gray-200"
          >
                         {/* Membership Type Selection */}
             <div className="mb-8">
               <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                 <Users className="mr-2 h-5 w-5 text-red-600" />
                 Choose Membership Type
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 {membershipTypes.map((type) => (
                   <div
                     key={type.id}
                     onClick={() => handleMembershipSelect(type.id)}
                     className={`cursor-pointer border-2 rounded-xl p-4 transition-all duration-200 ${
                       selectedType === type.id
                         ? "border-red-500 bg-red-50 shadow-lg"
                         : "border-gray-300 bg-white hover:border-red-300 hover:shadow-md"
                     }`}
                   >
                     <div className="flex items-center justify-between mb-2">
                       <div className={`inline-flex items-center justify-center w-8 h-8 ${type.color} text-white rounded-full`}>
                         {type.icon}
                       </div>
                       <div className="text-right">
                         <div className="text-lg font-bold text-gray-900">{type.title}</div>
                         <div className="text-sm font-semibold text-red-600">{type.price}/year</div>
                       </div>
                     </div>
                     <p className="text-xs text-gray-600 leading-relaxed">
                       {type.description}
                     </p>
                     {selectedType === type.id && (
                       <div className="mt-3 pt-3 border-t border-red-200">
                         <div className="flex items-center text-green-600 text-xs">
                           <CheckCircle className="h-3 w-3 mr-1" />
                           Selected
                         </div>
                       </div>
                     )}
                   </div>
                 ))}
               </div>
             </div>

             <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
               <Input 
                 label="Full Name" 
                 name="fullName" 
                 value={form.fullName} 
                 onChange={handleChange} 
                 required 
                 icon={<User />}
                 error={formErrors.fullName}
               />
               <Input 
                 label="Last Name" 
                 name="lastName" 
                 value={form.lastName} 
                 onChange={handleChange} 
                 required 
                 icon={<User />}
                 error={formErrors.lastName}
               />
               <Input 
                 label="Email" 
                 type="email" 
                 name="email" 
                 value={form.email} 
                 onChange={handleChange} 
                 required 
                 icon={<Mail />}
                 error={formErrors.email}
               />
               <Input 
                 label="Phone" 
                 name="phone" 
                 value={form.phone} 
                 onChange={handleChange} 
                 icon={<Phone />}
               />
               <Input 
                 label="BCBA/BCaBA #" 
                 name="bcba" 
                 value={form.bcba} 
                 onChange={handleChange} 
                 icon={<Award />}
               />
               <Input 
                 label="Affiliation" 
                 name="affiliation" 
                 value={form.affiliation} 
                 onChange={handleChange} 
                 icon={<Building />}
               />
               <PasswordInput 
                 label="Password" 
                 name="password" 
                 value={form.password} 
                 onChange={handleChange} 
                 required 
                 showPassword={showPassword}
                 setShowPassword={setShowPassword}
                 strength={passwordStrength}
                 error={formErrors.password}
               />
               <Input 
                 label="Billing Name" 
                 name="billingName" 
                 value={form.billingName} 
                 onChange={handleChange} 
                 required 
                 icon={<CreditCard />}
                 error={formErrors.billingName}
               />
               <Input 
                 label="Billing Address" 
                 name="billingAddress" 
                 value={form.billingAddress} 
                 onChange={handleChange} 
                 required 
                 icon={<CreditCard />}
                 error={formErrors.billingAddress}
               />
             </div>

                         {/* Form Validation Summary */}
             {Object.keys(formErrors).length > 0 && (
               <motion.div
                 initial={{ opacity: 0, y: -10 }}
                 animate={{ opacity: 1, y: 0 }}
                 className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg"
               >
                 <div className="flex items-center mb-2">
                   <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                   <h4 className="text-sm font-semibold text-red-800">Please fix the following errors:</h4>
                 </div>
                 <ul className="text-sm text-red-700 space-y-1">
                   {Object.entries(formErrors).map(([field, error]) => (
                     <li key={field} className="flex items-center">
                       <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                       {error}
                     </li>
                   ))}
                 </ul>
               </motion.div>
             )}

             {/* Payment Section */}
             {clientSecret && (
               <motion.div
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 transition={{ duration: 0.6 }}
                 className="mt-8"
               >
                 <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                   <div className="flex items-center mb-2">
                     <Shield className="h-5 w-5 text-blue-600 mr-2" />
                     <h4 className="text-sm font-semibold text-blue-800">Payment Security</h4>
                   </div>
                   <p className="text-sm text-blue-700">
                     Your payment information is secure and encrypted. We use Stripe for secure payment processing.
                   </p>
                 </div>
                 
                 <Elements options={{ clientSecret }} stripe={stripePromise}>
                   <CheckoutForm 
                     form={form} 
                     setMsg={setMsg} 
                     isFormValid={isFormValid}
                     validateForm={validateForm}
                   />
                 </Elements>
               </motion.div>
             )}

            {msg && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg"
              >
                <p className="text-red-700 text-center">{msg}</p>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}

function Input({ label, name, value, onChange, type = "text", required = false, icon, error }) {
  return (
    <div className="flex flex-col">
      <label htmlFor={name} className="text-sm font-medium text-gray-700 mb-2 flex items-center">
        {icon && <span className="mr-2 text-gray-500">{icon}</span>}
        {label} {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        name={name}
        id={name}
        type={type}
        value={value}
        onChange={onChange}
        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors ${
          error ? 'border-red-500 bg-red-50' : 'border-gray-300'
        }`}
        required={required}
        placeholder={label}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600 flex items-center">
          <AlertCircle className="h-3 w-3 mr-1" />
          {error}
        </p>
      )}
    </div>
  );
}

function PasswordInput({ label, name, value, onChange, required, showPassword, setShowPassword, strength, error }) {
  const getStrengthColor = (score) => {
    if (score <= 1) return "bg-red-500";
    if (score === 2) return "bg-orange-500";
    if (score === 3) return "bg-yellow-500";
    if (score === 4) return "bg-blue-500";
    return "bg-green-500";
  };

  const getStrengthTextColor = (score) => {
    if (score <= 1) return "text-red-600";
    if (score === 2) return "text-orange-600";
    if (score === 3) return "text-yellow-600";
    if (score === 4) return "text-blue-600";
    return "text-green-600";
  };

  return (
    <div className="flex flex-col">
      <label htmlFor={name} className="text-sm font-medium text-gray-700 mb-2 flex items-center">
        <Shield className="mr-2 h-4 w-4 text-gray-500" />
        {label} {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        <input
          name={name}
          id={name}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={onChange}
          className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors ${
            error ? 'border-red-500 bg-red-50' : 'border-gray-300'
          }`}
          required={required}
          placeholder={label}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 pr-3 flex items-center"
        >
          {showPassword ? (
            <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
          ) : (
            <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
          )}
        </button>
      </div>

      {/* Password Strength Indicator */}
      {value && (
        <div className="mt-3">
          {/* Strength Bar */}
          <div className="flex items-center mb-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2 mr-3">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${getStrengthColor(strength.score)}`}
                style={{ width: `${(strength.score / 5) * 100}%` }}
              ></div>
            </div>
            <span className={`text-xs font-medium ${getStrengthTextColor(strength.score)}`}>
              {strength.feedback}
            </span>
          </div>

          {/* Requirements List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
            <div className={`flex items-center ${strength.checks.length ? 'text-green-600' : 'text-gray-500'}`}>
              <CheckCircle className={`h-3 w-3 mr-1 ${strength.checks.length ? 'text-green-500' : 'text-gray-400'}`} />
              At least 8 characters
            </div>
            <div className={`flex items-center ${strength.checks.uppercase ? 'text-green-600' : 'text-gray-500'}`}>
              <CheckCircle className={`h-3 w-3 mr-1 ${strength.checks.uppercase ? 'text-green-500' : 'text-gray-400'}`} />
              One uppercase letter
            </div>
            <div className={`flex items-center ${strength.checks.lowercase ? 'text-green-600' : 'text-gray-500'}`}>
              <CheckCircle className={`h-3 w-3 mr-1 ${strength.checks.lowercase ? 'text-green-500' : 'text-gray-400'}`} />
              One lowercase letter
            </div>
            <div className={`flex items-center ${strength.checks.number ? 'text-green-600' : 'text-gray-500'}`}>
              <CheckCircle className={`h-3 w-3 mr-1 ${strength.checks.number ? 'text-green-500' : 'text-gray-400'}`} />
              One number
            </div>
            <div className={`flex items-center ${strength.checks.special ? 'text-green-600' : 'text-gray-500'}`}>
              <CheckCircle className={`h-3 w-3 mr-1 ${strength.checks.special ? 'text-green-500' : 'text-gray-400'}`} />
              One special character
            </div>
                     </div>
         </div>
       )}

       {/* Error Message */}
       {error && (
         <p className="mt-1 text-sm text-red-600 flex items-center">
           <AlertCircle className="h-3 w-3 mr-1" />
           {error}
         </p>
       )}
     </div>
   );
 }
