"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

// Utility function to limit text to 250 words
function truncateWords(text, limit) {
  if (!text) return "";
  const words = text.split(" ");
  return words.length > limit
    ? words.slice(0, limit).join(" ") + "..."
    : text;
}

export default function Home() {
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  const staticSlides = [
    {
      image: "/static/banner1.jpg",
      title: "Welcome to Arkaba",
      subtitle: "Empowering communities through action",
    },
    {
      image: "/static/banner2.jpg",
      title: "Volunteer with Us",
      subtitle: "Make an impact today",
    },
  ];

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const res = await fetch("/api/events?bannerOnly=true&upcoming=true");
        const data = await res.json();
        const eventSlides = Array.isArray(data.events)
          ? data.events.map((event) => ({
              image: event.backgroundImage,
              title: event.title,
              subtitle: truncateWords(event.description, 15),
              cta: "View Event",
              link: `/events`,
            }))
          : [];

        setSlides([...staticSlides, ...eventSlides]);
      } catch (error) {
        console.error("Error loading slides:", error);
        setSlides(staticSlides); // fallback to static slides
      }
    };

    fetchSlides();
  }, []);

  useEffect(() => {
    if (slides.length > 0) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 6000);
      return () => clearInterval(interval);
    }
  }, [slides]);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {slides.length > 0 ? (
        <>
          <Image
            src={slides[currentSlide]?.image}
            alt={slides[currentSlide]?.title || "Slide Image"}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute top-0 left-0 w-full h-full bg-black/60 flex flex-col justify-center items-center text-center text-white px-4">
            <h1 className="text-4xl md:text-6xl font-bold">
              {slides[currentSlide]?.title}
            </h1>
            <p className="mt-4 text-xl md:text-2xl max-w-4xl">
              {slides[currentSlide]?.subtitle}
            </p>
            {slides[currentSlide]?.cta && (
              <a
                href={slides[currentSlide]?.link}
                className="mt-6 bg-white text-black px-6 py-3 rounded-full hover:bg-gray-200"
              >
                {slides[currentSlide]?.cta}
              </a>
            )}
          </div>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white text-2xl"
          >
            <FaArrowLeft />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white text-2xl"
          >
            <FaArrowRight />
          </button>
        </>
      ) : (
        <div className="h-screen flex items-center justify-center text-white">
          <p>Loading slides...</p>
        </div>
      )}
    </section>
  );
}



    // "use client";

// import Image from "next/image";
// import { useState, useEffect, useRef } from "react";
// import { motion, useAnimation } from "framer-motion";
// import { FaArrowRight, FaArrowLeft, FaUsers, FaRegCalendarCheck, FaGraduationCap } from "react-icons/fa";
// import { RiTeamFill } from "react-icons/ri";

// export default function Home() {
//   const [slides, setSlides] = useState([]);
//   const [currentSlide, setCurrentSlide] = useState(0);
//   const controls = useAnimation();
//   const animatedSectionRef = useRef(null);

//   useEffect(() => {
//     const fetchEvents = async () => {
//       try {
//         const res = await fetch("/api/events");
//         const data = await res.json();
//         setSlides(
//           data.map((event) => ({
//             image: event.backgroundImage,
//             title: event.title,
//             subtitle: event.description,
//             cta: "View Event",
//             link: `/events/${event._id}`,
//           }))
//         );
//       } catch (error) {
//         console.error("Failed to load banner events:", error);
//       }
//     };

//     fetchEvents();
//   }, []);

//   useEffect(() => {
//     const interval = setInterval(() => {
//       setCurrentSlide((prev) => (prev + 1) % slides.length);
//     }, 6000);
//     return () => clearInterval(interval);
//   }, [slides.length]);

//   const nextSlide = () => {
//     setCurrentSlide((prev) => (prev + 1) % slides.length);
//   };

//   const prevSlide = () => {
//     setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
//   };

//   return (
//     <section className="relative h-screen w-full overflow-hidden">
//       {slides.length > 0 && (
//         <>
//           <Image
//             src={slides[currentSlide].image}
//             alt="Slide background"
//             fill
//             className="object-cover"
//             priority
//           />
//           <div className="absolute top-0 left-0 w-full h-full bg-black/50 flex flex-col items-center justify-center text-white text-center p-4">
//             <h1 className="text-4xl md:text-6xl font-bold">{slides[currentSlide].title}</h1>
//             <p className="mt-4 text-lg md:text-2xl">{slides[currentSlide].subtitle}</p>
//             <a
//               href={slides[currentSlide].link || "#"}
//               className="mt-6 bg-white text-black px-6 py-3 rounded-full hover:bg-gray-200"
//             >
//               {slides[currentSlide].cta}
//             </a>
//           </div>
//           <button
//             onClick={prevSlide}
//             className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white text-2xl"
//           >
//             <FaArrowLeft />
//           </button>
//           <button
//             onClick={nextSlide}
//             className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white text-2xl"
//           >
//             <FaArrowRight />
//           </button>
//         </>
//       )}
//     </section>
//   );
// }

// // Exporting for use in other sections if needed (e.g., counters section)
// export const counters = [
//   { icon: <FaUsers size={40} />, value: 1200, label: "Members", suffix: "+" },
//   { icon: <FaRegCalendarCheck size={40} />, value: 87, label: "Events Hosted", suffix: "+" },
//   { icon: <FaGraduationCap size={40} />, value: 450, label: "CEUs Granted", suffix: "+" },
//   { icon: <RiTeamFill size={40} />, value: 35, label: "Board Members", suffix: "" }
// ];

//   const membershipTiers = [
//     {
//       name: "Student",
//       price: 25,
//       description: "Ideal for those pursuing certification",
//       features: [
//         "Access to student resources",
//         "Discounted event rates",
//         "Mentorship program",
//         "Job board access"
//       ],
//       popular: false
//     },
//     {
//       name: "Affiliate",
//       price: 75,
//       description: "For allied professionals and supporters",
//       features: [
//         "All student benefits",
//         "Quarterly webinars",
//         "Professional directory listing",
//         "2 free CEUs annually"
//       ],
//       popular: false
//     },
//     {
//       name: "Professional",
//       price: 125,
//       description: "For certified behavior analysts",
//       features: [
//         "All affiliate benefits",
//         "Unlimited CEUs",
//         "Leadership opportunities",
//         "Research collaboration",
//         "Premium resource library"
//       ],
//       popular: true
//     }
//   ];

//   const features = [
//     {
//       icon: <MdOutlineScience size={48} className="text-red-600" />,
//       title: "Evidence-Based Practices",
//       description: "Access the latest research and implementation strategies"
//     },
//     {
//       icon: <FaChalkboardTeacher size={48} className="text-red-600" />,
//       title: "Professional Development",
//       description: "Continuing education opportunities tailored to your needs"
//     },
//     {
//       icon: <MdGroups size={48} className="text-red-600" />,
//       title: "Community Engagement",
//       description: "Connect with peers through local chapters and special interest groups"
//     },
//     {
//       icon: <FaHandsHelping size={48} className="text-red-600" />,
//       title: "Advocacy Initiatives",
//       description: "Participate in legislative efforts to advance the field"
//     },
//     {
//       icon: <FaBookOpen size={48} className="text-red-600" />,
//       title: "Resource Library",
//       description: "Exclusive access to treatment protocols, assessments, and materials"
//     }
//   ];

//   return (
//     <main className="bg-white text-gray-900 overflow-x-hidden">
//       {/* Animated Hero Slider */}
//       <section className="relative h-screen w-full overflow-hidden">
//         <AnimatePresence mode="wait">
//           <motion.div
//             key={currentSlide}
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             transition={{ duration: 1 }}
//             className="absolute inset-0"
//           >
//             <Image 
//               src={heroSlides[currentSlide].image} 
//               alt="Hero background" 
//               layout="fill" 
//               objectFit="cover" 
//               quality={100}
//               priority
//             />
//             <div className="absolute inset-0 bg-black bg-opacity-40" />
//           </motion.div>
//         </AnimatePresence>

//         <div className="relative z-20 h-full flex flex-col justify-center items-center text-center px-4">
//           <motion.div
//             key={`title-${currentSlide}`}
//             initial={{ y: 50, opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             transition={{ duration: 0.8 }}
//             className="max-w-4xl"
//           >
//             <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white drop-shadow-lg">
//               {heroSlides[currentSlide].title}
//             </h1>
//             <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto">
//               {heroSlides[currentSlide].subtitle}
//             </p>
//             <motion.a
//               whileHover={{ scale: 1.05 }}
//               whileTap={{ scale: 0.95 }}
//               href="#membership"
//               className="inline-block bg-red-600 hover:bg-red-700 text-white font-semibold px-8 py-4 rounded-lg text-lg shadow-lg transition-all"
//             >
//               {heroSlides[currentSlide].cta}
//             </motion.a>
//           </motion.div>

//           {/* Slider Controls */}
//           <div className="absolute bottom-10 left-0 right-0 flex justify-center space-x-4">
//             {heroSlides.map((_, index) => (
//               <button
//                 key={index}
//                 onClick={() => setCurrentSlide(index)}
//                 className={`w-3 h-3 rounded-full transition-all ${currentSlide === index ? 'bg-white w-6' : 'bg-white/50'}`}
//                 aria-label={`Go to slide ${index + 1}`}
//               />
//             ))}
//           </div>

//           <button 
//             onClick={prevSlide}
//             className="absolute left-4 md:left-10 top-1/2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-3 rounded-full z-30 transition-all"
//             aria-label="Previous slide"
//           >
//             <FaArrowLeft size={24} />
//           </button>
//           <button 
//             onClick={nextSlide}
//             className="absolute right-4 md:right-10 top-1/2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-3 rounded-full z-30 transition-all"
//             aria-label="Next slide"
//           >
//             <FaArrowRight size={24} />
//           </button>
//         </div>
//       </section>

//       {/* Animated Counters */}
//       <section className="py-20 bg-gradient-to-r from-red-50 to-gray-50">
//         <div className="max-w-7xl mx-auto px-4 grid sm:grid-cols-2 md:grid-cols-4 gap-8 text-center">
//           {counters.map((counter, index) => (
//             <motion.div 
//               key={index}
//               initial={{ opacity: 0, y: 50 }}
//               whileInView={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.6, delay: index * 0.15 }}
//               viewport={{ once: true }}
//               className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition-shadow"
//             >
//               <div className="text-red-600 mb-4 flex justify-center">{counter.icon}</div>
//               <motion.h2 
//                 className="text-5xl font-bold text-gray-800 mb-2"
//                 initial={{ scale: 0.9 }}
//                 whileInView={{ scale: 1 }}
//                 transition={{ duration: 0.6 }}
//               >
//                 {counter.value}{counter.suffix}
//               </motion.h2>
//               <p className="text-gray-600 text-lg">{counter.label}</p>
//             </motion.div>
//           ))}
//         </div>
//       </section>

//       {/* Features Grid */}
//       <section id="features" className="py-20 bg-white" ref={animatedSectionRef}>
//         <div className="max-w-7xl mx-auto px-4">
//           <motion.div
//             initial={{ opacity: 0, y: 30 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6 }}
//             viewport={{ once: true }}
//             className="text-center mb-16"
//           >
//             <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Join ARKABA?</h2>
//             <div className="w-20 h-1 bg-red-600 mx-auto mb-6"></div>
//             <p className="text-xl text-gray-600 max-w-3xl mx-auto">
//               We provide comprehensive support for behavior analysis professionals at every career stage
//             </p>
//           </motion.div>

//           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
//             {features.map((feature, index) => (
//               <motion.div
//                 key={index}
//                 initial={{ opacity: 0, y: 30 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.5, delay: index * 0.1 }}
//                 viewport={{ once: true }}
//                 whileHover={{ y: -10 }}
//                 className="bg-gray-50 p-8 rounded-xl shadow-sm hover:shadow-md transition-all"
//               >
//                 <div className="mb-5">{feature.icon}</div>
//                 <h3 className="text-2xl font-semibold text-gray-800 mb-3">{feature.title}</h3>
//                 <p className="text-gray-600">{feature.description}</p>
//               </motion.div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Rest of your components... */}
//       {/* (Keep all other sections the same as in the previous implementation) */}

    
  


//       {/* Parallax Section */}
//       <section className="relative py-32 bg-fixed bg-cover bg-center overflow-hidden" style={{ backgroundImage: 'url(/images/parallax-bg.jpg)' }}>
//         <div className="absolute inset-0 bg-red-900/80"></div>
//         <div className="relative z-10 max-w-5xl mx-auto px-4 text-center text-white">
//           <motion.h2
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.8 }}
//             className="text-3xl md:text-5xl font-bold mb-8"
//           >
//             Transforming Lives Through Behavior Analysis
//           </motion.h2>
//           <motion.p
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.8, delay: 0.2 }}
//             className="text-xl mb-10 max-w-3xl mx-auto"
//           >
//             Our members are making a difference in schools, clinics, and communities across Arkansas
//           </motion.p>
//           <motion.a
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.8, delay: 0.4 }}
//             whileHover={{ scale: 1.05 }}
//             href="#membership"
//             className="inline-block bg-white text-red-700 font-semibold px-8 py-3 rounded-lg text-lg shadow-lg"
//           >
//             Join Our Mission
//           </motion.a>
//         </div>
//       </section>

//       {/* Testimonials Carousel */}
//       <section className="py-20 bg-gray-50">
//         <div className="max-w-6xl mx-auto px-4">
//           <motion.div
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.6 }}
//             className="text-center mb-16"
//           >
//             <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">What Our Members Say</h2>
//             <div className="w-20 h-1 bg-red-600 mx-auto"></div>
//           </motion.div>

//           <div className="grid md:grid-cols-3 gap-8">
//             {testimonials.map((testimonial, index) => (
//               <motion.div
//                 key={index}
//                 initial={{ opacity: 0, y: 50 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.6, delay: index * 0.2 }}
//                 viewport={{ once: true }}
//                 className="bg-white p-8 rounded-xl shadow-md hover:shadow-lg transition-all"
//               >
//                 <FaQuoteLeft className="text-red-600 text-3xl mb-4" />
//                 <p className="text-gray-700 text-lg italic mb-6">{testimonial.quote}</p>
//                 <div className="border-t pt-4">
//                   <p className="font-semibold text-gray-900">{testimonial.author}</p>
//                   <p className="text-gray-600">{testimonial.role}</p>
//                 </div>
//               </motion.div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Membership Tiers */}
//       <section id="membership" className="py-20 bg-white">
//         <div className="max-w-7xl mx-auto px-4">
//           <motion.div
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.6 }}
//             className="text-center mb-16"
//           >
//             <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Membership Options</h2>
//             <div className="w-20 h-1 bg-red-600 mx-auto mb-6"></div>
//             <p className="text-xl text-gray-600 max-w-3xl mx-auto">
//               Choose the membership that fits your professional needs and goals
//             </p>
//           </motion.div>

//           <div className="grid md:grid-cols-3 gap-8 items-stretch">
//             {membershipTiers.map((tier, index) => (
//               <motion.div
//                 key={index}
//                 initial={{ opacity: 0, y: 50 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.6, delay: index * 0.2 }}
//                 viewport={{ once: true }}
//                 whileHover={{ y: -10 }}
//                 onHoverStart={() => setIsHoveringCard(index)}
//                 onHoverEnd={() => setIsHoveringCard(null)}
//                 className={`relative rounded-xl overflow-hidden shadow-lg transition-all ${tier.popular ? 'border-2 border-red-500' : 'border border-gray-200'}`}
//               >
//                 {tier.popular && (
//                   <div className="absolute top-0 right-0 bg-red-600 text-white px-4 py-1 text-sm font-bold transform rotate-12 translate-x-2 -translate-y-2">
//                     MOST POPULAR
//                   </div>
//                 )}
//                 <div className="p-8">
//                   <h3 className="text-2xl font-bold text-gray-800 mb-2">{tier.name}</h3>
//                   <p className="text-gray-600 mb-6">{tier.description}</p>
//                   <div className="mb-8">
//                     <span className="text-4xl font-bold text-red-600">${tier.price}</span>
//                     <span className="text-gray-500">/year</span>
//                   </div>
//                   <ul className="space-y-3 mb-8">
//                     {tier.features.map((feature, i) => (
//                       <li key={i} className="flex items-start">
//                         <svg className="h-5 w-5 text-green-500 mr-2 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
//                         </svg>
//                         <span>{feature}</span>
//                       </li>
//                     ))}
//                   </ul>
//                   <motion.button
//                     whileHover={{ scale: 1.03 }}
//                     whileTap={{ scale: 0.97 }}
//                     className={`w-full py-3 px-6 rounded-lg font-semibold ${tier.popular ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
//                   >
//                     Join Now
//                   </motion.button>
//                 </div>
//               </motion.div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Events Section */}
//       <section id="events" className="py-20 bg-gray-50">
//         <div className="max-w-7xl mx-auto px-4">
//           <motion.div
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.6 }}
//             className="text-center mb-16"
//           >
//             <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Upcoming Events</h2>
//             <div className="w-20 h-1 bg-red-600 mx-auto mb-6"></div>
//             <p className="text-xl text-gray-600 max-w-3xl mx-auto">
//               Join our professional development events and earn CEUs
//             </p>
//           </motion.div>

//           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
//             {[1, 2, 3].map((i) => (
//               <motion.div
//                 key={i}
//                 initial={{ opacity: 0, y: 30 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.5, delay: i * 0.1 }}
//                 viewport={{ once: true }}
//                 whileHover={{ y: -10 }}
//                 className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all"
//               >
//                 <div className="relative h-48">
//                   <Image 
//                     src={`/images/event-${i}.jpg`} 
//                     alt={`Event ${i}`} 
//                     layout="fill" 
//                     objectFit="cover" 
//                     className="transition-transform duration-500 hover:scale-105"
//                   />
//                   <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
//                     {i === 1 ? "3 CEUs" : i === 2 ? "1.5 CEUs" : "6 CEUs"}
//                   </div>
//                 </div>
//                 <div className="p-6">
//                   <div className="flex justify-between items-start mb-2">
//                     <h3 className="text-xl font-bold text-gray-800">Advanced ABA Techniques {i}</h3>
//                     <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
//                       {i === 1 ? "Virtual" : i === 2 ? "In-Person" : "Hybrid"}
//                     </span>
//                   </div>
//                   <div className="flex items-center text-gray-600 mb-3">
//                     <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
//                     </svg>
//                     <span>June {10 + i}, 2023</span>
//                   </div>
//                   <p className="text-gray-600 mb-4">
//                     {i === 1 
//                       ? "Explore cutting-edge interventions for complex behavioral challenges" 
//                       : i === 2 
//                       ? "Hands-on workshop for implementing evidence-based practices" 
//                       : "Comprehensive training series covering assessment to intervention"}
//                   </p>
//                   <div className="flex justify-between items-center">
//                     <span className="text-gray-800 font-medium">
//                       {i === 1 ? "Free for Members" : `$${i === 2 ? "45" : "120"}`}
//                     </span>
//                     <motion.a
//                       whileHover={{ x: 5 }}
//                       href="#"
//                       className="text-red-600 font-semibold flex items-center"
//                     >
//                       Details <FaArrowRight className="ml-1" />
//                     </motion.a>
//                   </div>
//                 </div>
//               </motion.div>
//             ))}
//           </div>

//           <motion.div
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.6, delay: 0.3 }}
//             className="text-center mt-12"
//           >
//             <a 
//               href="#" 
//               className="inline-flex items-center px-6 py-3 border border-red-600 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-colors"
//             >
//               View All Events <FaArrowRight className="ml-2" />
//             </a>
//           </motion.div>
//         </div>
//       </section>

//       {/* Final CTA */}
//       <section className="py-24 bg-gradient-to-r from-red-600 to-red-800 text-white">
//         <div className="max-w-4xl mx-auto px-4 text-center">
//           <motion.h2
//             initial={{ opacity: 0, y: 30 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6 }}
//             className="text-3xl md:text-5xl font-bold mb-6"
//           >
//             Ready to Elevate Your Practice?
//           </motion.h2>
//           <motion.p
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.6, delay: 0.2 }}
//             className="text-xl mb-10 max-w-2xl mx-auto"
//           >
//             Join Arkansas' most vibrant community of behavior analysis professionals today
//           </motion.p>
//           <motion.div
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.6, delay: 0.4 }}
//             className="flex flex-col sm:flex-row justify-center gap-4"
//           >
//             <motion.a
//               whileHover={{ scale: 1.05 }}
//               whileTap={{ scale: 0.95 }}
//               href="#membership"
//               className="bg-white text-red-600 font-semibold px-8 py-4 rounded-lg text-lg shadow-lg"
//             >
//               Become a Member
//             </motion.a>
//             <motion.a
//               whileHover={{ scale: 1.05 }}
//               whileTap={{ scale: 0.95 }}
//               href="#events"
//               className="bg-transparent border-2 border-white text-white font-semibold px-8 py-4 rounded-lg text-lg hover:bg-white hover:text-red-600 transition-colors"
//             >
//               Attend an Event
//             </motion.a>
//           </motion.div>
//         </div>
//       </section>

//       {/* Footer */}
//       <footer className="bg-gray-900 text-gray-300 pt-16 pb-8">
//         <div className="max-w-7xl mx-auto px-4">
//           <div className="grid md:grid-cols-4 gap-10 mb-12">
//             <div>
//               <h3 className="text-white text-xl font-bold mb-4">ARKABA</h3>
//               <p className="mb-4">Advancing the science and practice of behavior analysis in Arkansas</p>
//               <div className="flex space-x-4">
//                 <a href="#" className="text-gray-400 hover:text-white transition-colors">
//                   <span className="sr-only">Facebook</span>
//                   <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
//                     <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
//                   </svg>
//                 </a>
//                 <a href="#" className="text-gray-400 hover:text-white transition-colors">
//                   <span className="sr-only">Twitter</span>
//                   <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
//                     <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
//                   </svg>
//                 </a>
//                 <a href="#" className="text-gray-400 hover:text-white transition-colors">
//                   <span className="sr-only">LinkedIn</span>
//                   <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
//                     <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
//                   </svg>
//                 </a>
//               </div>
//             </div>
//             <div>
//               <h4 className="text-white text-lg font-semibold mb-4">Quick Links</h4>
//               <ul className="space-y-2">
//                 <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
//                 <li><a href="#events" className="hover:text-white transition-colors">Events</a></li>
//                 <li><a href="#membership" className="hover:text-white transition-colors">Membership</a></li>
//                 <li><a href="#" className="hover:text-white transition-colors">Resources</a></li>
//                 <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
//               </ul>
//             </div>
//             <div>
//               <h4 className="text-white text-lg font-semibold mb-4">Resources</h4>
//               <ul className="space-y-2">
//                 <li><a href="#" className="hover:text-white transition-colors">CEU Portal</a></li>
//                 <li><a href="#" className="hover:text-white transition-colors">Job Board</a></li>
//                 <li><a href="#" className="hover:text-white transition-colors">Research Library</a></li>
//                 <li><a href="#" className="hover:text-white transition-colors">Ethics Guidelines</a></li>
//                 <li><a href="#" className="hover:text-white transition-colors">Member Directory</a></li>
//               </ul>
//             </div>
//             <div>
//               <h4 className="text-white text-lg font-semibold mb-4">Contact</h4>
//               <address className="not-italic">
//                 <p className="mb-2">123 Behavior Way</p>
//                 <p className="mb-2">Little Rock, AR 72201</p>
//                 <p className="mb-2">info@arkaba.org</p>
//                 <p>(501) 555-1234</p>
//               </address>
//             </div>
//           </div>
//           <div className="border-t border-gray-800 pt-8 text-center">
//             <p>&copy; {new Date().getFullYear()} Arkansas Association for Behavior Analysis. All rights reserved.</p>
//           </div>
//         </div>
//       </footer>
//     </main>
//   );
